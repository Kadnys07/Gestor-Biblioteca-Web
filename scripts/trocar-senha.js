// Troca a senha de um gestor já existente na tabela "gestores".
// Lê ADMIN_EMAIL e ADMIN_PASSWORD do ambiente (.env) e grava só o hash bcrypt.
// Uso: npm run trocar-senha
require('dotenv').config();
const bcrypt = require('bcrypt');

const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const senha = process.env.ADMIN_PASSWORD || '';

if (!email || senha.length < 12) {
    console.error('Defina ADMIN_EMAIL e ADMIN_PASSWORD (mínimo de 12 caracteres). Veja o .env.example.');
    process.exit(1);
}
// O bcrypt ignora tudo o que passa de 72 bytes.
if (Buffer.byteLength(senha) > 72) {
    console.error('ADMIN_PASSWORD não pode passar de 72 bytes.');
    process.exit(1);
}

const pool = require('../config/db');

(async () => {
    try {
        const hash = await bcrypt.hash(senha, 12);
        const result = await pool.query('UPDATE gestores SET hash_senha = $1 WHERE email = $2', [hash, email]);
        if (result.rowCount === 0) {
            console.error('Nenhum gestor com esse e-mail. Nada foi alterado.');
            process.exitCode = 1;
        } else {
            console.log('Senha trocada.');
        }
    } catch (err) {
        console.error('Erro ao trocar a senha:', err.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
})();
