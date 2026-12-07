/* STUDYMATE CHROME EXTENSION */

function cleanDomain(domain) {

    return String(domain)
        .toLowerCase()
        .trim()
        .replace(/^https?:\/\//, "")
        .replace(/^www\./, "")
        .split("/")[0]
        .split(":")[0];
}


/* VALIDATE DOMAINS */

function validateDomains(sites) {

    if (!Array.isArray(sites)) return [];

    return [...new Set(
        sites
            .map(cleanDomain)
            .filter(domain =>
                /^(?:[a-z0-9-]+\.)+[a-z]{2,}$/.test(domain)
            )
    )].slice(0, 30);
}


/* ENABLE OR DISABLE BLOCKING */

async function setBlocking(enabled, sites) {

    const existingRules =
        await chrome.declarativeNetRequest.getSessionRules();

    const removeRuleIds = existingRules.map(rule => rule.id);

    let addRules = [];

    if (enabled) {

        const domains = validateDomains(sites);

        addRules = domains.map((domain, index) => ({

            id: 1000 + index,

            priority: 1,

            action: {
                type: "block"
            },

            condition: {
                urlFilter: "||" + domain + "^",
                resourceTypes: [
                    "main_frame",
                    "sub_frame"
                ]
            }

        }));

    }

    await chrome.declarativeNetRequest.updateSessionRules({
        removeRuleIds,
        addRules
    });

    await chrome.storage.session.set({
        focusMode: enabled,
        blockedSites: enabled
            ? validateDomains(sites)
            : []
    });

    return {
        ok: true,
        active: enabled
    };
}


/* RECEIVE STUDYMATE MESSAGES */

chrome.runtime.onMessage.addListener(
    (message, sender, sendResponse) => {

        if (message.type === "SET_FOCUS") {

            setBlocking(
                message.enabled === true,
                message.sites || []
            )
            .then(sendResponse)
            .catch(error => {

                sendResponse({
                    ok: false,
                    active: false,
                    message: error.message
                });

            });

            return true;
        }


        if (message.type === "GET_STATUS") {

            chrome.storage.session.get([
                "focusMode",
                "blockedSites"
            ])
            .then(data => {

                sendResponse({
                    ok: true,
                    active: data.focusMode === true,
                    sites: data.blockedSites || []
                });

            })
            .catch(error => {

                sendResponse({
                    ok: false,
                    active: false,
                    message: error.message
                });

            });

            return true;
        }

    }
);