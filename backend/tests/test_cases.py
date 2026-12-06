import secrets

ORIGIN = {"Origin": "http://localhost:3000"}
PASSWORD = "correct horse battery staple"


def register_and_login(client, *, name: str) -> str:
    email = f"case-{secrets.token_hex(8)}@example.com"
    registered = client.post(
        "/api/v1/auth/register",
        headers=ORIGIN,
        json={
            "email": email,
            "password": PASSWORD,
            "full_name": name,
            "preferred_language": "en",
        },
    )
    assert registered.status_code == 201
    logged_in = client.post(
        "/api/v1/auth/login",
        headers=ORIGIN,
        json={"email": email, "password": PASSWORD},
    )
    assert logged_in.status_code == 200
    return email


def case_payload() -> dict[str, str]:
    reference = f"LC-{secrets.token_hex(4).upper()}"
    return {
        "reference_no": reference,
        "title": "Sample title",
        "case_type": "civil",
        "court": "Sample court",
    }


def test_case_creation_is_isolated_and_audited(api_client) -> None:
    register_and_login(api_client, name="First Lawyer")
    payload = case_payload()
    created = api_client.post("/api/v1/cases", headers=ORIGIN, json=payload)

    assert created.status_code == 201
    case = created.json()
    assert case["reference_no"] == payload["reference_no"]
    assert case["status"] == "open"

    fetched = api_client.get(f"/api/v1/cases/{case['id']}")
    assert fetched.status_code == 200
    audit = api_client.get(f"/api/v1/cases/{case['id']}/audit")
    assert audit.status_code == 200
    assert audit.json()[0]["action"] == "case.created"


def test_case_creation_requires_origin_and_session(api_client) -> None:
    missing_origin = api_client.post("/api/v1/cases", json=case_payload())
    unauthenticated = api_client.post(
        "/api/v1/cases", headers=ORIGIN, json=case_payload()
    )

    assert missing_origin.status_code in {401, 403}
    assert unauthenticated.status_code == 401


def test_other_organization_cannot_read_or_patch_case(api_client) -> None:
    register_and_login(api_client, name="Owner Lawyer")
    created = api_client.post(
        "/api/v1/cases", headers=ORIGIN, json=case_payload()
    )
    assert created.status_code == 201
    case_id = created.json()["id"]

    api_client.cookies.clear()
    register_and_login(api_client, name="Other Lawyer")

    assert api_client.get(f"/api/v1/cases/{case_id}").status_code == 404
    patched = api_client.patch(
        f"/api/v1/cases/{case_id}",
        headers=ORIGIN,
        json={"title": "Changed"},
    )
    assert patched.status_code == 404
    assert api_client.get("/api/v1/cases").json() == []
