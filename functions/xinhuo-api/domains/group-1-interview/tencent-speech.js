"use strict";

const crypto = require("node:crypto");

function sha256Hex(data, key) {
  if (key) return crypto.createHmac("sha256", key).update(data).digest("hex");
  return crypto.createHash("sha256").update(data).digest("hex");
}

function tc3Sign(secretId, secretKey, service, host, action, version, region, payload) {
  const timestamp = Math.floor(Date.now() / 1000);
  const date = new Date(timestamp * 1000).toISOString().slice(0, 10).replace(/-/g, "-");
  const algorithm = "TC3-HMAC-SHA256";
  const contentType = "application/json; charset=utf-8";
  const canonicalHeaders = `content-type:${contentType}\nhost:${host}\nx-tc-action:${action.toLowerCase()}\n`;
  const signedHeaders = "content-type;host;x-tc-action";
  const canonicalRequest = `POST\n/\n\n${canonicalHeaders}\n${signedHeaders}\n${sha256Hex(payload)}`;
  const credentialScope = `${date}/${service}/tc3_request`;
  const stringToSign = `${algorithm}\n${timestamp}\n${credentialScope}\n${sha256Hex(canonicalRequest)}`;
  const secretDate = sha256Hex(date, `TC3${secretKey}`);
  const secretService = sha256Hex(service, Buffer.from(secretDate, "hex"));
  const secretSigning = sha256Hex("tc3_request", Buffer.from(secretService, "hex"));
  const signature = sha256Hex(stringToSign, Buffer.from(secretSigning, "hex"));
  const authorization = `${algorithm} Credential=${secretId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;
  return { authorization, timestamp, contentType };
}

function getTencentCredentials() {
  return {
    secretId: process.env.TENCENT_SECRET_ID || process.env.TENCENTCLOUD_SECRETID || "",
    secretKey: process.env.TENCENT_SECRET_KEY || process.env.TENCENTCLOUD_SECRETKEY || "",
    token: process.env.TENCENT_TOKEN || process.env.TENCENTCLOUD_SESSIONTOKEN || "",
  };
}

async function tc3Request(secretId, secretKey, service, host, action, version, region, payload, token = "") {
  const body = JSON.stringify(payload);
  const sign = tc3Sign(secretId, secretKey, service, host, action, version, region, body);
  const headers = {
    "Content-Type": sign.contentType,
    Host: host,
    "X-TC-Action": action,
    "X-TC-Version": version,
    "X-TC-Timestamp": String(sign.timestamp),
    Authorization: sign.authorization,
  };
  if (region) headers["X-TC-Region"] = region;
  if (token) headers["X-TC-Token"] = token;
  const response = await fetch(`https://${host}`, {
    method: "POST",
    headers,
    body,
    signal: AbortSignal.timeout(15000),
  });
  return response.json();
}

module.exports = { getTencentCredentials, tc3Request };
