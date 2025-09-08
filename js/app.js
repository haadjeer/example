const API_URL = 'https://basic-backend-production.up.railway.app/graphql';

// Load consultation types when page loads
document.addEventListener('DOMContentLoaded', loadConsultationTypes);

async function loadConsultationTypes() {
    const select = document.getElementById('consultationType');
    select.disabled = true;
    
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                query: `{
                    getAllConsultationTypes {
                        id
                        name
                    }
                }`
            })
        });
        
        const result = await response.json();
        
        if (result.errors) {
            throw new Error(JSON.stringify(result.errors, null, 2));
        }
        
        // Clear loading message
        select.innerHTML = '<option value="">Select a consultation type</option>';
        
        // Add consultation types to select
        result.data.getAllConsultationTypes.forEach(type => {
            const option = document.createElement('option');
            option.value = type.id;
            option.textContent = type.name;
            select.appendChild(option);
        });
        
        select.disabled = false;
    } catch (error) {
        document.getElementById('result').textContent = `Error loading consultation types: ${error.message}`;
        console.error('Error:', error);
    }
}

async function createConsultation() {
    const name = document.getElementById('name').value.trim();
    const phonenumber = document.getElementById('phonenumber').value.trim();
    const consultationTypeId = document.getElementById('consultationType').value;
    const resultElement = document.getElementById('result');
    const submitBtn = document.getElementById('submitBtn');
    const loadingElement = document.getElementById('loading');
    
    // Basic validation
    if (!name || !phonenumber || !consultationTypeId) {
        alert('Please fill in all fields');
        return;
    }
    
    const query = `
        mutation CreateConsultation($input: CreateConsultInput!) {
            createConsultation(input: $input) {
                id
                name
                phonenumber
                createdAt
                consultationType {
                    id
                    name
                }
            }
        }
    `;
    
    const variables = {
        input: {
            name,
            phonenumber,
            consultationTypeId: parseInt(consultationTypeId)
        }
    };
    
    try {
        submitBtn.disabled = true;
        loadingElement.style.display = 'inline-block';
        
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                query,
                variables
            })
        });
        
        const result = await response.json();
        
        if (result.errors) {
            throw new Error(JSON.stringify(result.errors, null, 2));
        }
        
        // Show success message
        resultElement.textContent = 'Consultation created successfully!\n\n' + 
            JSON.stringify(result.data.createConsultation, null, 2);
        
        // Clear form
        document.getElementById('name').value = '';
        document.getElementById('phonenumber').value = '';
        
        // Refresh the list
        await getAllConsultations();
        
    } catch (error) {
        resultElement.textContent = `Error: ${error.message}`;
        console.error('Error:', error);
    } finally {
        submitBtn.disabled = false;
        loadingElement.style.display = 'none';
    }
}

async function getAllConsultations() {
    const resultElement = document.getElementById('result');
    const refreshBtn = document.getElementById('refreshBtn');
    const loadingElement = document.getElementById('loading');
    
    try {
        refreshBtn.disabled = true;
        loadingElement.style.display = 'inline-block';
        
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                query: `{
                    getAllConsults {
                        id
                        name
                        phonenumber
                        createdAt
                        consultationType {
                            id
                            name
                        }
                    }
                }`
            })
        });
        
        const result = await response.json();
        
        if (result.errors) {
            throw new Error(JSON.stringify(result.errors, null, 2));
        }
        
        if (result.data.getAllConsults.length === 0) {
            resultElement.textContent = 'No consultations found.';
            return;
        }
        
        // Format the results for better readability
        const formattedResults = result.data.getAllConsults.map(consult => {
            console.log('Consult data:', consult); // Debug log
            return {
                ID: consult.id,
                Name: consult.name,
                Phone: consult.phonenumber,
                Type: consult.consultationType ? consult.consultationType.name : 'N/A',
                'Type ID': consult.consultationType ? consult.consultationType.id : 'N/A',
                'Created At': consult.createdAt
            };
        });
        
        resultElement.textContent = JSON.stringify(formattedResults, null, 2);
        
    } catch (error) {
        resultElement.textContent = `Error: ${error.message}`;
        console.error('Error:', error);
    } finally {
        refreshBtn.disabled = false;
        loadingElement.style.display = 'none';
    }
}
