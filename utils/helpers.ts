import randomstring from 'randomstring';

export const ApiKeyGenerator = () => {
    let api_key;
    api_key = randomstring.generate({
        charset: 'alphanumeric',
        capitalization: 'uppercase',
        length: 12
    })

    return api_key;
}