const FEEDBACK_API_URL =
  "https://teja-adusumilli-dev-ed.my.salesforce-sites.com/services/apexrest/FeedbackAPI/";

exports.handler = async (event) => {
  if (event.httpMethod !== "GET" && event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers: { Allow: "GET, POST" },
      body: "Method Not Allowed",
    };
  }

  const headers = { Accept: "application/json" };
  let body;

  if (event.httpMethod === "POST") {
    headers["Content-Type"] = "application/json";
    body = event.body;
  }

  try {
    const response = await fetch(FEEDBACK_API_URL, {
      method: event.httpMethod,
      headers,
      body,
    });
    const responseText = await response.text();

    return {
      statusCode: response.status,
      headers: {
        "Content-Type": response.headers.get("content-type") || "application/json",
        "Cache-Control": "no-store",
      },
      body: responseText,
    };
  } catch (error) {
    console.error("[salesforce-feedback]", error);
    return {
      statusCode: 502,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: "Unable to reach the feedback service." }),
    };
  }
};
