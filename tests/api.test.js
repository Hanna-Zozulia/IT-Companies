const request = require('supertest');
const fs = require('fs');
const path = require('path');

// Define the path for the test CSV file and sample data
const TEST_CSV_PATH = path.join(__dirname, 'test_competitors.csv');
const sampleCsvData = `ID,CompanyName,Industry,RegistrationDate,Description,City
REG-123,Test Co,Tech,2023-01-01,A test company,Testville`;

// Declare app variable to be assigned in beforeEach
let app;

describe('API Endpoints', () => {

    // Before each test, reset modules, set up the environment, and load the app
    beforeEach(() => {
        // Reset module cache to allow environment variables to be set before server loads
        jest.resetModules();

        // Set the environment variable to point to the test CSV file
        process.env.CSV_PATH = TEST_CSV_PATH;

        // Create the test CSV file with initial data
        fs.writeFileSync(TEST_CSV_PATH, sampleCsvData, 'utf8');

        // Now require the app. It will use the CSV_PATH from the environment variable.
        app = require('../server').app;
    });

    // After each test, clean up the created file
    afterEach(() => {
        fs.unlinkSync(TEST_CSV_PATH);
    });

    // Test suite for GET /api/competitors
    describe('GET /api/competitors', () => {
        it('should return a list of competitors with a 200 status', async () => {
            const response = await request(app).get('/api/competitors');
            expect(response.statusCode).toBe(200);
            expect(response.body).toBeInstanceOf(Array);
            expect(response.body.length).toBe(1);
            expect(response.body[0].CompanyName).toBe('Test Co');
        });
    });

    // Test suite for POST /api/competitors
    describe('POST /api/competitors', () => {
        it('should add a new competitor and return it with a 201 status', async () => {
            const newCompetitor = {
                companyName: 'New Corp',
                industry: 'Startup',
                registrationDate: '2024-01-01',
                description: 'A new company',
                city: 'New City'
            };

            const response = await request(app)
                .post('/api/competitors')
                .send(newCompetitor);

            expect(response.statusCode).toBe(201);
            expect(response.body.CompanyName).toBe('New Corp');
            expect(response.body.ID).toBeDefined();

            // Verify the data was actually written to the file
            const fileContent = fs.readFileSync(TEST_CSV_PATH, 'utf8');
            expect(fileContent).toContain('New Corp');
        });

        it('should return a 400 status if required fields are missing', async () => {
            const incompleteCompetitor = { companyName: 'Incomplete Corp' };

            const response = await request(app)
                .post('/api/competitors')
                .send(incompleteCompetitor);

            expect(response.statusCode).toBe(400);
            expect(response.body.message).toBe('Company name and registraton date are required');
        });
    });

    // Test suite for DELETE /api/competitors/:id
    describe('DELETE /api/competitors/:id', () => {
        it('should return a 404 status for a non-existent ID', async () => {
            const response = await request(app).delete('/api/competitors/NON-EXISTENT-ID');
            expect(response.statusCode).toBe(404);
            expect(response.body.message).toBe('Company not found');
        });

        it('should delete an existing competitor and return a 200 status', async () => {
            const response = await request(app).delete('/api/competitors/REG-123');
            
            expect(response.statusCode).toBe(200);
            expect(response.body.message).toBe('Company deleted successfully');

            // Verify the data was actually removed from the file
            const fileContent = fs.readFileSync(TEST_CSV_PATH, 'utf8');
            expect(fileContent).not.toContain('Test Co');
            // Ensure headers are not deleted
            expect(fileContent).toContain('ID,CompanyName,Industry');
        });
    });
});