const argon2 = require('argon2');

async function generate() {
    const password = 'SuperSecret123!';
    const hash = await argon2.hash(password);
    console.log('Скопируй этот хеш:');
    console.log(hash);
}

generate();