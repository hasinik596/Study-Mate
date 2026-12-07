/* CONNECT STUDYMATE WEBSITE TO CHROME EXTENSION */

window.addEventListener("message", function(event) {

    if (event.source !== window) return;

    const data = event.data;

    if (
        !data ||
        data.source !== "STUDYMATE_PAGE"
    ) {
        return;
    }

    chrome.runtime.sendMessage({

        type: data.type,

        enabled: data.enabled,

        sites: data.sites || []

    }, function(response) {

        const error = chrome.runtime.lastError;

        window.postMessage({

            source: "STUDYMATE_EXTENSION",

            requestId: data.requestId,

            ok: !error && response?.ok === true,

            active: response?.active === true,

            message: error
                ? error.message
                : response?.message || ""

        }, window.location.origin);

    });

});