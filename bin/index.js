#!/usr/bin/env node
import { Command } from 'commander';
import { processFile } from '../src/index.js';
import fs from 'fs';
import path from 'path';

/**
 * Dynamically imports package.json to retrieve CLI metadata such as
 * description and version, ensuring synchronization with project info.
 */
const pkg = await import("../package.json", { with: { type: "json" } });

const program = new Command();

/**
 * Sets up the CLI using Commander.js:
 * - Sets the command name, description, and version from package.json.
 * - Adds a required <file> argument for the .xlsx file to process.
 * - Validates the file existence and extension before processing.
 * - Delegates processing to the processFile function.
 */
program
    .name('ruptela-fmio') // CLI command name
    .description(pkg.default.description) // CLI description from package.json
    .version(pkg.default.version) // CLI version from package.json
    .argument('<file>', 'Path to the .xlsx file to process (must be a valid Excel file)') // Required argument
    .action((file, options) => {
        // Validate file existence and extension before processing
        if (!fs.existsSync(file)) {
            console.error('The specified file does not exist.');
            process.exit(1);
        }
        if (path.extname(file).toLowerCase() !== '.xlsx') {
            console.error('The file must have a .xlsx extension.');
            process.exit(1);
        }
        processFile(file, options);
    });

// Parse and execute the CLI with provided arguments
program.parse(process.argv);
