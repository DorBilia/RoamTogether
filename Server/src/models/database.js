import { Sequelize } from "sequelize";

export const sequelize = new Sequelize(
    process.env.MYSQL_DATABASE,
    process.env.MYSQL_USER,
    process.env.MYSQL_PASSWORD,
    {
        host: process.env.MYSQL_HOST,
        port: Number(process.env.MYSQL_PORT) || 3306,
        dialect: "mysql",
        dialectOptions: {
            decimalNumbers: true,
            // MySQL 8 password login without TLS, safe only on the local machine
            allowPublicKeyRetrieval: ["localhost", "127.0.0.1"].includes(process.env.MYSQL_HOST),
        },
        pool: {
            max: 10,
        },
        logging: (sql) => console.log("[SQL]", sql),
    }
);
