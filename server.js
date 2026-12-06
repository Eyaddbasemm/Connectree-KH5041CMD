require('dotenv').config();

const app = require('./index')
const pool = require('./db')

const PORT = process.env.PORT || 5000;

async function startServer(){

    try {

        await pool.query('SELECT 1');
        console.log('MySQL connected successfully.');

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });

    } catch(err){ 
        console.error('Database connection failed:', err.code || err.message);
        process.exit(1)
    }  
};

startServer();