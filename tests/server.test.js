// Import the function to be tested
const { parseCSV } = require('../server');

// Test suite for the parseCSV function
describe('parseCSV', () => {

    // Test case: should correctly parse valid CSV data
    test('should parse valid CSV data correctly', () => {
        const csvData = `ID,Name,Industry\n1,TestCorp,Tech\n2,Sample Inc,Finance`;
        const expected = [
            { ID: '1', Name: 'TestCorp', Industry: 'Tech' },
            { ID: '2', Name: 'Sample Inc', Industry: 'Finance' }
        ];
        expect(parseCSV(csvData)).toEqual(expected);
    });

    // Test case: should return an empty array for empty input
    test('should return an empty array for empty input', () => {
        const csvData = '';
        expect(parseCSV(csvData)).toEqual([]);
    });

    // Test case: should return an empty array if there is only a header line
    test('should return an empty array for data with only a header', () => {
        const csvData = 'ID,Name,Industry';
        expect(parseCSV(csvData)).toEqual([]);
    });

    // Test case: should ignore empty lines in the CSV data
    test('should handle empty lines within the data', () => {
        const csvData = `ID,Name\n\n1,TestCorp\n\n2,Sample Inc`;
        const expected = [
            { ID: '1', Name: 'TestCorp' },
            { ID: '2', Name: 'Sample Inc' }
        ];
        expect(parseCSV(csvData)).toEqual(expected);
    });

    // Test case: should return null for rows with mismatched column counts and filter them out
    test('should filter out rows with mismatched column counts', () => {
        const csvData = `ID,Name,Industry\n1,TestCorp\n2,Sample Inc,Finance,Extra`;
        const expected = []; // Both lines have mismatched columns, so they should be filtered out
        expect(parseCSV(csvData)).toEqual(expected);
    });

    // Test case: should handle CSV data with leading/trailing spaces in headers and values
    test('should trim whitespace from headers and values', () => {
        const csvData = ` ID , Name  \n  1  ,  TestCorp   `;
        const expected = [
            { ID: '1', Name: 'TestCorp' }
        ];
        expect(parseCSV(csvData)).toEqual(expected);
    });
});
