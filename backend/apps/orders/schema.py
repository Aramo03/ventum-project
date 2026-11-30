"""OpenAPI additions for the purchase contract.

The Idram callback stays a plain Django view so the body remains form data
and the answer remains the text OK / FAIL. Spectacular does not see that
view on its own, so the path is added here.
"""


def include_idram_callback(result, generator, request, public):
    paths = result.setdefault("paths", {})
    key = "/api/payments/idram/result/"
    if key in paths:
        return result

    paths[key] = {
        "post": {
            "operationId": "idram_result",
            "tags": ["payments"],
            "summary": "Idram result callback",
            "description": (
                "Precheck and payment confirmation. "
                "The body is form data. The response text is OK or FAIL, not JSON."
            ),
            "requestBody": {
                "required": True,
                "content": {
                    "application/x-www-form-urlencoded": {
                        "schema": {
                            "type": "object",
                            "properties": {
                                "EDP_PRECHECK": {"type": "string"},
                                "EDP_BILL_NO": {"type": "string"},
                                "EDP_REC_ACCOUNT": {"type": "string"},
                                "EDP_AMOUNT": {"type": "string"},
                                "EDP_PAYER_ACCOUNT": {"type": "string"},
                                "EDP_TRANS_ID": {"type": "string"},
                                "EDP_TRANS_DATE": {"type": "string"},
                                "EDP_CHECKSUM": {"type": "string"},
                            },
                        }
                    }
                },
            },
            "responses": {
                "200": {"description": "OK"},
                "400": {"description": "FAIL"},
            },
        }
    }
    return result
