# Ruptela FMIO Exporter

A project to process Ruptela IO parameter Excel files and export the information to a clean, structured JSON file.

## Table of Contents

- [Description](#description)
- [Requirements](#requirements)
- [Installation](#installation)
- [Project Structure](#project-structure)
- [Usage](#usage)
- [Contributing](#contributing)
- [License](#license)

## Description

This project converts Ruptela IO parameter Excel files into a clean, structured JSON file, ready to be consumed by other applications or automated processes.

## Requirements

- Node.js >= 18.x
- pnpm (optional, recommended)
- Excel file with IO Parameters sheet

## Installation

Install dependencies:
```sh
pnpm install
# or
npm install
```

## Project Structure

```
biome.json
package.json
pnpm-lock.yaml
README.md
bin/
  index.js
src/
  index.js
  utils/
    strUtils.js
dist/
  ioParameters.json
```

## Usage

Run the command to process your Excel file:
```sh
ruptela-fmio <path/to/file.xlsx>
```
The `ioParameters.json` file will be automatically generated in the `dist/` folder.

## Contributing

If you want to contribute, please create a branch for your feature or fix:
```sh
git checkout -b my-feature
```
Make your changes and open a pull request clearly describing your contribution.

## License

This project is licensed under the GPL-3.0-or-later License.
