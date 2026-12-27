---
url: https://wiki.ivao.aero/en/home/devops/api/documentation-v2
title: API Documentation v2
changed: 2026-10-17
---

# Public APIs

IVAO Public APIs don't require any authentication nor access request.

## Whazzup v2 API Documentation

This section of the IVAO DevOPS Documentation wiki describes important information on how to retrieve data from IVAO servers as a client-side application.

-   [How to retrieve Whazzup Files?](https://wiki.ivao.aero/en/home/devops/api/whazuup/how-to-retrieve-v2)
-   [Whazzup File Format](https://wiki.ivao.aero/en/home/devops/api/whazuup/file-format-v2)

## ATIS Whazzup v2 API Documentation

This section of the IVAO DevOPS Documentation wiki describes important information on how to retrieve data from IVAO servers as a client-side application.

-   [How to retrieve ATIS Whazzup Files?](https://wiki.ivao.aero/en/home/devops/api/whazuup/how-to-retrieve-atis-v2)
-   [Whazzup File Format](https://wiki.ivao.aero/en/home/devops/api/whazuup/file-format-atis-v2)

## Flight Plan System API Documentation

This section of the IVAO Web Development Documentation wiki describes how you can send your data to the FPL system externally. For more information, visit the next [link](https://wiki.ivao.aero/en/home/devops/api/flightplan).

# Private APIs

IVAO Private APIs require users to be authenticated in order to query them. [Click Here to get request your own access](https://wiki.ivao.aero/en/home/devops/websites/developers)

IVAO Private API Documentations could be found under [this link](https://api.ivao.aero/docs).

IVAO OAuth Scopes description can be found [here](https://wiki.ivao.aero/en/home/devops/api/oauth-scopes).

> **NEW:** IVAO API Keys are now **avaliable**. Get yours at our [Developers Website](https://wiki.ivao.aero/en/home/devops/websites/developers)

> **Notice:** IVAO API access is now open to **everyone**! Do not hesitate to request your own access [here](https://wiki.ivao.aero/en/home/devops/websites/developers)!

## Authenticating against Private APIs

### API Keys

The easiest way to use our APIs, once you generated credentials on the Developers website, is to generate an API Key that you can pass as:

-   Query Param: `https://api.ivao.aero/v2/airports?apiKey=YOUR_API_KEY_GOES_HERE`
-   HTTP Header:
    -   Key: `apiKey`
    -   Value: `YOUR_API_KEY_GOES_HERE`

For both ways, accepted names are case-insensitive:

-   `apiKey`
-   `apikey`
-   `APIKEY`
-   `x-api-key`
-   `X-API-KEY`

_You can find an example [here](https://github.com/ivaoaero/OAuth-samples/blob/main/nodejs-pure/api-key.js)_

> This will authenticate you as an application and you won't be able to endpoints that expect a form of user authentication (e.g., `/v2/users/me/*`)

### OAuth2

To use OAuth2 to authenticate your application, please refer to our samples repository that documents it all and gives you samples a multiple coding languages: [ivaoaero/OAuth-samples](https://github.com/ivaoaero/OAuth-samples)

> With this method, you can either authenticated as an app (`client_credentials` flow), or on behalf of a user (through SSO) to perform some actions

## User Data Access Rules

If you want to access some user personal information or perform actions on their behalf, you need their consent first (due to GDPR reasons).
To do so, you need to put the user through the OAuth2 flow, with the needed scopes, at least once. Once the user has consented to grant you the requested grants, you can use one of the following authentication methods to make the request:

-   User's OAuth2 Access token
-   Your app's API Key
-   Your app's OAuth2 client_credentials Access Token

**TL;DR,** you don't need to store the user's Access Token to continue accessing the API on his behalf, just use your app's credentials and the API will be able to check if consent was granted in the past.

### Example scenario

> You want the firstName, lastName, email for user [VID].

If you make a request to `https://api.ivao.aero/v2/users/485573` with your app's API Key or OAuth2, you will only receive the public data related to that user (division, country, ratings, hours, staff positions, etc...)

First, you need to put the user through SSO with the scopes `profile` & `email`, in return you'll get the user's OAuth2 Access token. But, you aren't forced to use it to make the request as the user's consent is now linked to the application that redirected the user to SSO.

Now, if you make the request `https://api.ivao.aero/v2/users/485573` with any form of authentication listed above, you will be able to get the user's `firstName`, `lastName`, and `email` !

## API Webhooks

You can also be directly notified when something happens on the network. For this, checkout the dedicated page: [Webhooks](https://wiki.ivao.aero/en/home/devops/websites/webhooks)

## Error Messages

In addition to the [standard HTTP error code](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status#client_error_responses), we have augmented some of our error response to detail what is happening, especially around authentication errors.
A response body is usually formatted the following way:

    {
        "message": "JWT verification error: jwt expired",
        "error": "tokenexpired",
        "statusCode": 401,
        "error_uri": "https://wiki.ivao.aero/en/home/devops/api/documentation-v2#error-messages"
    }

If you want to handle specific situations based on error messages, we recommend hard-coding either the **HTTP Status Code** or **error** field from the response payload. Here are the value you'll most often encounter:

-   `not_authenticated`: No OAuth2 token nor API was found in the request but is required for this endpoint
-   `not_authenticated_with_oauth2`: No OAuth2 token was found in the request but is required for this endpoint
    -   If you believe such endpoint should/could be usable with an API Key, please reach out to [web@ivao.aero](mailto:web@ivao.aero)
-   `not_authenticated_as_user`: No user-issued (`authorization_code` grant) OAuth2 token was found in the request but is required for this endpoint
    -   If you believe such endpoint should/could be usable from an autonomous app, please reach out to [web@ivao.aero](mailto:web@ivao.aero)
-   `not_authenticated_as_application`: No app-issued (`client_credentials` grant) OAuth2 token was found in the request but is required for this endpoint
    -   If you believe such endpoint should/could be usable from an user token, please reach out to [web@ivao.aero](mailto:web@ivao.aero)
-   `hq_application_required`: This endpoint is restricted to HQ-managed apps
    -   If you need to use an HQ endpoint, please reach out to [web@ivao.aero](mailto:web@ivao.aero) so we can make it available for everyone.
-   `missing_permissions`: The user/app is missing at least one permission to access the endpoint
-   `missing_scopes`: The token is missing at least one scope to access the endpoint
-   `invalid_api_key`: The provided API Key isn't registered to any application
-   `inactive_application`: The provided token/key is linked to an inactive application
-   `invalid_token`: Generic error occured while validating JWT token
-   `incorrect_token`: JWT token is malformed or isn't issued by IVAO
-   `expired_token`: The provided JWT token is expired
-   `not_before_token`: The provided token is not yet valid (should never happen with IVAO issuers)
-   `revoked_token`: The provided token was revoked
-   `not_found`: Classic 404 error, either the route doesn't exist or the requested resource (by id) doesn't exist
-   `forbidden`: Classic 403 error, you don't have access to that endpoint/resource
-   `unauthorized`: Classic 401 error, no authentication method (OAuth token or API Key) where found in the request
-   `bad_request`: The payload doesn't match the expected format or content

### Previous error messages

Please check that your code isn't checking against any of those messages, as they have been replaced with the payload above:

-   `This auth token has been revoked or expired`
-   `Couldn't extract token from request`
-   `No auth token found in request`
-   `Couldn't decode auth token`
-   `Couldn't verify if that token exist`
-   `Can't find the token issuer`
-   `Can't find the host from the request`
-   `This host is not allowed for this token issuer`
-   `Auth token issued by a non-approved source`
-   `Failed to find the application details`
-   `Failed to find the consumer`
-   `Failed to authenticate the consumer`

## Magic values

The reponse you get from the API is really close to how our database is structured behind the scenes. This is why some values are IDs referencing other rows, but not always included in the body. Here is a list of most common references you might encounter while using our API.
If you encounter that isn't listed down below, please get in touch with us.

### ATC Ratings

-   2: AS1
-   3: AS2
-   4: AS3
-   5: ADC
-   6: APC
-   7: ACC
-   8: SEC
-   9: SAI
-   10: CAI

### Network Ratings

-   0: Suspended
-   1: Inactive User
-   2: Active User
-   3: In Memoriam
-   4: Deleted

### Pilot Ratings

-   2: FS1
-   3: FS2
-   4: FS3
-   5: PP
-   6: SPP
-   7: CP
-   8: ATP
-   9: SFI
-   10: CFI

### Aircraft engines

-   1: Jet
-   2: Piston
-   3: Turboprop/Turboshaft
-   4: Electric
-   5: Rocket
-   7: glider

### Division Active Status

-   -1: Suspended
-   0: Under Construction
-   1: Active
