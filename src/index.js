import xlsx from "xlsx";
import fs from "fs";
import path from "path";
import {toCamelCase} from "./utils/strUtils.js";

/**
 * Processes an Excel file and generates a JSON file with the processed data.
 *
 * @param {string} file - The path to the Excel file to process.
 * @param {Object} [options={}] - Optional parameters for processing.
 * @returns {Object} - The processed data as a JavaScript object.
 */
export function processFile(file, options = {}) {
    const workbook = xlsx.readFile(file); // Read the Excel file
    const sheetName = workbook.SheetNames.find(name => name === 'IO Parameters') || workbook.SheetNames[0]; // Find the target sheet or use the first one

    if (!sheetName) {
        console.error('No sheets found in the file.'); // Log error if no sheets are found
        process.exit(1); // Exit the process
    }

    const data = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName], { defval: null }); // Convert sheet data to JSON
    if (!data.length) {
        console.log('No data found in the sheet.'); // Log if no data is found
        return;
    }

    const mapper = data.reduce((acc, row) => {
        const processed = processRow(row); // Process each row
        if (processed?.ioId != null) {
            const { ioId, ...rest } = processed;
            acc[ioId] = rest; // Map processed data by ioId
        }
        return acc;
    }, {});

    const distDir = path.join('dist');
    if (!fs.existsSync(distDir)) {
        fs.mkdirSync(distDir, { recursive: true });
    }
    const outputPath = path.join(distDir, 'ioParameters.json');
    fs.writeFileSync(outputPath, JSON.stringify(mapper, null, 2), 'utf8');
    console.log(`Output written to ${outputPath}`); // Log the output path
    return mapper; // Return the processed data
}

/**
 * Normalizes a value by trimming whitespace and converting specific strings.
 *
 * @param {*} value - The value to normalize.
 * @returns {*} - The normalized value.
 */
function normalizeValue(value) {
    if (typeof value === "string") {
        const trimmed = value.trim().replace(/[\s\u00A0]+/g, ""); // Remove extra spaces
        if (!trimmed || value === "-" || value === "No") return value === "No" ? false : null; // Handle specific cases
        if (value === "Yes") return true; // Convert "Yes" to true
    }
    return value; // Return the original value if no changes are needed
}

/**
 * Parses a multiplier and offset value from a string.
 *
 * @param {string} value - The value to parse.
 * @returns {Object|null} - An object with `multiplier` and `offset` properties, or null if invalid.
 */
function parseMultiplierOffsetValue(value) {
    if (!value || value === '-') return null; // Return null for invalid values

    const cleaned = String(value)
        .replace(/\(.*\)|[a-zA-Z]+/g, '') // Remove parentheses and letters
        .replace(/(\d),(\d)/g, '$1.$2') // Normalize decimal commas
        .replace(/([0-9.])\s*,\s*([\-\d.]+)/g, '$1;$2') // Separate multiplier and offset
        .replace(/\s+/g, '') // Remove extra spaces
        .trim();

    const [multiplierStr, offsetStr] = cleaned.split(';'); // Split into multiplier and offset
    const match = cleaned.match(/-?\d*\.?\d+(\/-?\d+)?/); // Match numeric values or fractions

    let multiplier = 1, offset = 0;

    if (match) {
        const [numerator, denominator] = match[0].split('/').map(Number); // Parse fractions
        multiplier = denominator ? numerator / denominator : Number(match[0]); // Calculate multiplier
        if (Number(match[0]) < 0) offset = Number(match[0]); // Handle negative values
    }

    if (offsetStr && !isNaN(Number(offsetStr))) offset = Number(offsetStr); // Parse offset if valid

    return { multiplier, offset }; // Return the parsed values
}

/**
 * Parses error values from a string into an array of objects.
 *
 * @param {string} value - The value to parse.
 * @returns {Array|null} - An array of parsed error values or null if invalid.
 */
function parseErrorValues(value) {
    if (!value || value === '-') return null; // Return null for invalid values

    return String(value).trim().split(/;|,|\band\b/i).flatMap(v => {
        const rangeMatch = v.match(/^([\S]+)\s+to\s+([\S]+)$/i); // Match ranges
        if (rangeMatch) {
            return [{
                type: 'range',
                from: /^0x/i.test(rangeMatch[1]) ? rangeMatch[1] : Number(rangeMatch[1]), // Parse range start
                to: /^0x/i.test(rangeMatch[2]) ? rangeMatch[2] : Number(rangeMatch[2]) // Parse range end
            }];
        }

        return [...v.matchAll(/0x[a-zA-Z0-9]+|\d+/g)].map(match => ({
            type: 'value',
            value: /^0x/i.test(match[0]) ? match[0] : Number(match[0]) // Parse individual values
        }));
    });
}

/**
 * Processes a single row of data, normalizing and parsing its values.
 *
 * @param {Object} row - The row to process.
 * @returns {Object|null} - The processed row or null if invalid.
 */
function processRow(row) {
    const parsers = {
        multiplierOffset: parseMultiplierOffsetValue, // Parser for multiplier and offset
        errorValues: parseErrorValues // Parser for error values
    };

    const result = Object.entries(row).reduce((acc, [key, value]) => {
        const camelKey = toCamelCase(key).trim(); // Convert key to camelCase
        if (!camelKey || camelKey.toLowerCase() === 'empty') return acc; // Skip empty keys

        const parser = parsers[camelKey] || normalizeValue; // Select the appropriate parser
        acc[camelKey] = parser(value); // Parse and store the value
        return acc;
    }, {});

    if (result.ioId != null) {
        const { ioId, ...rest } = result;
        return { ioId, ...rest }; // Return the processed row with ioId separated
    }
    return null; // Return null if ioId is missing
}
