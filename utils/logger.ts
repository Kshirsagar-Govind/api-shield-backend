import { Request } from 'express';
import fs from 'fs'
import path, { dirname } from 'path';
import { Logform } from 'winston';

let logFilePath = path.join(__dirname, '..', 'logs', 'error.log');

const logger = (err: any) => {
    let logDir = path.dirname(logFilePath);
    if (!fs.existsSync(logDir)) {
        fs.mkdirSync(logDir, { recursive: true });
    }

    let log =
`------------------------------
${err.code}
------------------------------
[${new Date().toLocaleString()}]
Request ID : ${err.req_id}
Method : ${err.method}
Path : ${err.path}
Status Code: ${err.statusCode}   
Code: ${err.code}
Message: ${err.message}
Error Stack: ${err.stack}
------------------------------\n\n`
    fs.appendFileSync(logFilePath, log);
}

export default logger;