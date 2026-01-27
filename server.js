const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const crypto = require('crypto');

const app = express();
const PORT = 3000;
const CSV_PATH = process.env.CSV_PATH || path.join(__dirname, 'Data', 'competitors.csv');

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const parseCSV = (data) => {
    const lines = data.toString().trim().split('\n').filter(line => line.trim() !== '');
    if (lines.length < 2) return [];    

    const headers = lines[0].split(',').map(h => h.trim());
    return lines.slice(1).map(line => {
        const values = line.split(',').map(v => v.trim());
        
        if (values.length !== headers.length) return null;
        let obj = {};
        headers.forEach((header, index) => {
            obj[header] = values[index];
        });
        return obj;
    }).filter(Boolean)
};

//API Endpoints

app.get('/api/competitors', (req, res) => {

    if(!fs.existsSync(CSV_PATH)) {
        return res.status(404).json({message : 'competitors file not found'});
    }
    
    fs.readFile(CSV_PATH, 'utf8', (err, data) => {
        
        if (err) {
            return res.status(500).json({message : 'Error reading competitors file'});
        }
        
        const competitors = parseCSV(data);
        res.json(competitors);
    });
});

app. post('/api/competitors', (req, res) => {
    console.log('REQ BODY:', req.body);
    const { companyName, industry,registrationDate, description, city } = req.body;
    
    if(!companyName || !industry || !description || !city || !registrationDate) {
        return res.status(400).json({message : 'Company name and registraton date are required'});
    }

    const newCompetitor = {
        ID: `REG-${crypto.randomUUID().slice(0, 3).toUpperCase()}`,
        CompanyName: companyName,
        Industry: industry,
        Description: description,
        City: city,
        RegistrationDate: registrationDate
        
    };
    
    const csvLine = `\n${newCompetitor.ID},${newCompetitor.CompanyName},${newCompetitor.Industry},${newCompetitor.RegistrationDate},${newCompetitor.Description},${newCompetitor.City}`;

    fs.appendFile(CSV_PATH, csvLine, 'utf8', (err) => {

        if (err) {
            return res.status(500).json({message : 'Error saving new competitor'});
        }

        res.status(201).json(newCompetitor);
    });
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.delete('/api/competitors/:id', (req, res) => {
    const { id } = req.params;

    fs.readFile(CSV_PATH, 'utf8', (err, data) => {
        if (err) {
            return res.status(500).json({ message: 'Error reading file' });
        }

        const lines = data.trim().split('\n');
        const headers = lines[0];
        const dataLines = lines.slice(1);

        const filteredLines = dataLines.filter(line => !line.startsWith(id + ','));

        if (filteredLines.length === dataLines.length) {
            return res.status(404).json({ message: 'Company not found' });
        }

        const updatedData = [headers, ...filteredLines].join('\n');

        fs.writeFile(CSV_PATH, updatedData, 'utf8', err => {
            if (err) {
                return res.status(500).json({ message: 'Error writing file' });
            }

            res.json({ message: 'Company deleted successfully' });
        });
    });
});

// Start the server only if this file is run directly
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server is running on http://localhost:${PORT}`);
    });
}

module.exports = { parseCSV, app };