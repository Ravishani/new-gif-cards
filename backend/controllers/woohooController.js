
const crypto = require("crypto");

const getEnvValue = (key) => {
    const value = process.env[key];

    return typeof value === "string" ? value.trim() : "";
};

const getWoohooConfig = (environmentOverride) => {
    const environment = String(
        environmentOverride || process.env.WOOHOO_ENV || "sandbox"
    ).trim().toLowerCase();

    if (!["sandbox", "production"].includes(environment)) {
        throw new Error("Invalid Woohoo environment. Use sandbox or production.");
    }

    const production = environment === "production";

    return {
        environment,

        baseUrl: getEnvValue(
            production ? "BASE_URL_PROD" : "BASE_URL"
        ),

        clientId: getEnvValue(
            production ? "WOOHOO_CLIENTID_PROD" : "WOOHOO_CLIENTID"
        ),

        clientSecret: getEnvValue(
            production ? "WOOHOO_CLIENTSECRET_PROD" : "WOOHOO_CLIENTSECRET"
        ),

        username: getEnvValue(
            production ? "WOOHOO_USERNAME_PROD" : "WOOHOO_USERNAME"
        ),

        password: getEnvValue(
            production ? "WOOHOO_PASSWORD_PROD" : "WOOHOO_PASSWORD"
        ),

        authEndpoint: getEnvValue(
            production ? "WOOHOO_AUTH_PROD" : "WOOHOO_AUTH"
        ),

        tokenEndpoint: getEnvValue(
            production ? "WOOHOO_TOKEN_PROD" : "WOOHOO_TOKEN"
        ),

        balanceEndpoint:
            getEnvValue("WOOHOO_BALANCE_ENDPOINT") ||
            "rest/v3/balance",

        sku:
            getEnvValue("WOOHOO_BALANCE_SKU") ||
            "WOOHOO"
    };
};

const parseResponse = async (response) => {
    const text = await response.text();

    try {
        return text ? JSON.parse(text) : {};
    } catch {
        return {
            message: text
        };
    }
};

const makeWoohooRequest = async (url, options = {}) => {
    const response = await fetch(url, {
        ...options,
        signal: AbortSignal.timeout(30000)
    });

    const data = await parseResponse(response);

    return {
        success: response.ok,
        status: response.status,
        data
    };
};

const woohooAuthentication = async (environment) => {
    try {
        const config = getWoohooConfig(environment);

        const {
            baseUrl,
            clientId,
            clientSecret,
            username,
            password,
            authEndpoint,
            tokenEndpoint
        } = config;

        const prefix =
            config.environment === "production" ? "_PROD" : "";

        const missingFields = [];

        if (!baseUrl) {
            missingFields.push(
                `BASE_URL${prefix}`
            );
        }

        if (!clientId) {
            missingFields.push(
                `WOOHOO_CLIENTID${prefix}`
            );
        }

        if (!clientSecret) {
            missingFields.push(
                `WOOHOO_CLIENTSECRET${prefix}`
            );
        }

        if (!username) {
            missingFields.push(
                `WOOHOO_USERNAME${prefix}`
            );
        }

        if (!password) {
            missingFields.push(
                `WOOHOO_PASSWORD${prefix}`
            );
        }

        if (!authEndpoint) {
            missingFields.push(
                `WOOHOO_AUTH${prefix}`
            );
        }

        if (!tokenEndpoint) {
            missingFields.push(
                `WOOHOO_TOKEN${prefix}`
            );
        }

        if (missingFields.length) {
            return {
                success: false,
                message: "Woohoo authentication configuration is missing.",
                missingFields
            };
        }

        const base = baseUrl.replace(/\/+$/, "");

        const authUrl =
            `${base}/${authEndpoint.replace(/^\/+/, "")}`;

        const tokenUrl =
            `${base}/${tokenEndpoint.replace(/^\/+/, "")}`;

        console.log(
            "Woohoo Authentication Environment:",
            config.environment
        );

        const authResponse = await makeWoohooRequest(authUrl, {
            method: "POST",

            headers: {
                Accept: "application/json",
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                clientId,
                username,
                password
            })
        });

        if (!authResponse.success) {
            console.error("Woohoo Authorization Error:", {
                environment: config.environment,
                status: authResponse.status,
                response: authResponse.data
            });

            return {
                success: false,
                status: authResponse.status,
                message: "Unable to create Woohoo authorization code.",
                response: authResponse.data
            };
        }

        const authCode =
            authResponse.data?.authorizationCode;

        if (!authCode) {
            return {
                success: false,
                message: "Woohoo authorization code was not received.",
                response: authResponse.data
            };
        }

        const tokenResponse = await makeWoohooRequest(tokenUrl, {
            method: "POST",

            headers: {
                Accept: "application/json",
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                clientId,
                clientSecret,
                authorizationCode: authCode
            })
        });

        if (!tokenResponse.success) {
            console.error("Woohoo Token Error:", {
                environment: config.environment,
                status: tokenResponse.status,
                response: tokenResponse.data
            });

            return {
                success: false,
                status: tokenResponse.status,
                message: "Unable to generate Woohoo authentication token.",
                response: tokenResponse.data
            };
        }

        const authToken = tokenResponse.data?.token;

        if (!authToken) {
            return {
                success: false,
                message: "Woohoo authentication token was not received.",
                response: tokenResponse.data
            };
        }

        return {
            success: true,
            token: authToken,
            environment: config.environment
        };

    } catch (error) {
        console.error(
            "Woohoo Authentication Error:",
            error.message
        );

        return {
            success: false,
            message: error.message
        };
    }
};

class WoohooController {

    async checkBalance(req, res) {
        try {
            const cardNumber = String(
                req.body?.cardNumber ||
                req.body?.cardnumber ||
                ""
            ).trim();

            const pin = String(
                req.body?.pin || ""
            ).trim();

            const environment =
                req.body?.environment || undefined;

            if (!cardNumber || cardNumber.length < 14) {
                return res.status(422).json({
                    success: false,
                    message: "Card number must be at least 14 characters."
                });
            }

            if (!pin) {
                return res.status(422).json({
                    success: false,
                    message: "Card PIN is required."
                });
            }

            const config = getWoohooConfig(environment);

            const {
                baseUrl,
                clientSecret,
                balanceEndpoint,
                sku
            } = config;

            const missingFields = [];

            const prefix =
                config.environment === "production" ? "_PROD" : "";

            if (!baseUrl) {
                missingFields.push(
                    `BASE_URL${prefix}`
                );
            }

            if (!clientSecret) {
                missingFields.push(
                    `WOOHOO_CLIENTSECRET${prefix}`
                );
            }

            if (!balanceEndpoint) {
                missingFields.push(
                    "WOOHOO_BALANCE_ENDPOINT"
                );
            }

            if (missingFields.length) {
                return res.status(500).json({
                    success: false,
                    message: "Woohoo Balance API configuration is missing.",
                    environment: config.environment,
                    missingFields
                });
            }

            const authResponse = await woohooAuthentication(
                config.environment
            );

            if (!authResponse.success) {
                return res.status(502).json({
                    success: false,
                    message: authResponse.message,
                    environment: config.environment,
                    status: authResponse.status || 502,
                    response: authResponse.response || null,
                    missingFields: authResponse.missingFields || []
                });
            }

            const authToken = authResponse.token;

            const balanceUrl =
                `${baseUrl.replace(/\/+$/, "")}/${balanceEndpoint.replace(/^\/+/, "")}`;

            const dateAtClient = new Date().toISOString();

            const encodedUrl = encodeURIComponent(balanceUrl)
                .replace(/[!'()*]/g, (char) =>
                    `%${char.charCodeAt(0).toString(16).toUpperCase()}`
                );

            const signature = crypto
                .createHmac("sha512", clientSecret)
                .update(`POST&${encodedUrl}`)
                .digest("hex");

            console.log("Woohoo Balance Request:", {
                environment: config.environment,
                endpoint: balanceUrl
            });

            const response = await makeWoohooRequest(balanceUrl, {
                method: "POST",

                headers: {
                    dateAtClient,
                    signature,
                    Authorization: `Bearer ${authToken}`,
                    Accept: "*/*",
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    cardNumber,
                    pin,
                    sku
                })
            });

            if (!response.success) {
                console.error("Woohoo Balance API Error:", {
                    environment: config.environment,
                    status: response.status,
                    response: response.data
                });

                return res.status(response.status).json({
                    success: false,
                    message:
                        response.data?.message ||
                        "Woohoo Balance API request failed.",
                    environment: config.environment,
                    status: response.status,
                    data: response.data
                });
            }

            return res.status(200).json({
                success: true,
                message: "Card balance fetched successfully.",
                environment: config.environment,
                data: response.data
            });

        } catch (error) {
            console.error(
                "Woohoo Balance Controller Error:",
                error.message
            );

            return res.status(500).json({
                success: false,
                message: error.message ||
                    "Unable to check gift card balance.",
                environment:
                    req.body?.environment ||
                    process.env.WOOHOO_ENV ||
                    "sandbox"
            });
        }
    }
}

module.exports = new WoohooController();
