"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApiKeyGenerator = void 0;
const randomstring_1 = __importDefault(require("randomstring"));
const ApiKeyGenerator = () => {
    let api_key;
    api_key = randomstring_1.default.generate({
        charset: 'alphanumeric',
        capitalization: 'uppercase',
        length: 12
    });
    return api_key;
};
exports.ApiKeyGenerator = ApiKeyGenerator;
