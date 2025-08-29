const env = process.env.REACT_APP_ENV;

const dev_stg_domain = "https://test.img.subuu.tunyat.com/";

const prod_domain = "https://img.subuu.tunyat.com/";

const domain = env == 'production' ? prod_domain :
    env == 'development' ? dev_stg_domain :
        env == 'staging' ? dev_stg_domain :
            dev_stg_domain;

export const getEncodedURL = (key, width, height, fit = 'cover') => {

    const jsonStr = JSON.stringify({
        key: key,
        edits: {
            resize: {
                width: width,
                height: height,
                fit: fit
            }
        }
    })

    // const encodedJsonStr = btoa(jsonStr)
    const utf8Encode = new TextEncoder().encode(jsonStr);
    const encodedJsonStr = btoa(String.fromCharCode.apply(null, utf8Encode));

    const url = domain + encodedJsonStr

    return url
}

 
