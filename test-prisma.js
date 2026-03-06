const { PrismaClient } = require('@prisma/client');

async function main() {
    try {
        console.log("Instantiating PrismaClient...");
        const prisma = new PrismaClient({
            log: ['query', 'info', 'warn', 'error'],
        });
        console.log("Attempting query...");
        const res = await prisma.project.findFirst();
        console.log("Success:", !!res);
    } catch (err) {
        console.error("Caught Error Name:", err.name);
        console.error("Caught Error Message:", err.message);
        if (err.clientVersion) console.error("Prisma version:", err.clientVersion);
    }
}

main();
