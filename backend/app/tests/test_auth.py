import pytest

def test_register_and_login(client):
    # 1. Register a new user
    signup_data = {
        "email": "developer@maayajaal.ai",
        "password": "super-secure-password-123",
        "full_name": "Developer Admin",
        "organization_name": "Maayajaal Devs",
        "role": "Super Admin"
    }
    response = client.post("/api/v1/auth/register", json=signup_data)
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == signup_data["email"]
    assert data["full_name"] == signup_data["full_name"]
    assert data["role"] == signup_data["role"]
    assert "id" in data

    # 2. Try registering the same user again (should fail)
    response = client.post("/api/v1/auth/register", json=signup_data)
    assert response.status_code == 400
    assert response.json()["detail"] == "Email already registered"

    # 3. Login successfully
    login_data = {
        "username": signup_data["email"],
        "password": signup_data["password"]
    }
    response = client.post("/api/v1/auth/login", data=login_data)
    assert response.status_code == 200
    token_data = response.json()
    assert "access_token" in token_data
    assert token_data["token_type"] == "bearer"
    assert token_data["user"]["email"] == signup_data["email"]

    # 4. Login with incorrect password (should fail)
    bad_login_data = {
        "username": signup_data["email"],
        "password": "wrong-password"
    }
    response = client.post("/api/v1/auth/login", data=bad_login_data)
    assert response.status_code == 401
    assert response.json()["detail"] == "Incorrect email or password"

def test_password_recovery_flow(client):
    # 1. Register user first
    signup_data = {
        "email": "test-recovery@maayajaal.ai",
        "password": "old-password",
        "full_name": "Recovery User",
        "organization_name": "Recovery Org",
        "role": "Analyst"
    }
    client.post("/api/v1/auth/register", json=signup_data)

    # 2. Request forgot password code
    response = client.post("/api/v1/auth/forgot-password", json={"email": signup_data["email"]})
    assert response.status_code == 200
    forgot_data = response.json()
    assert forgot_data["status"] == "success"
    assert "code" in forgot_data
    reset_code = forgot_data["code"]

    # 3. Reset password using the code
    reset_data = {
        "email": signup_data["email"],
        "code": reset_code,
        "new_password": "brand-new-password-999"
    }
    response = client.post("/api/v1/auth/reset-password", json=reset_data)
    assert response.status_code == 200
    assert response.json()["status"] == "success"

    # 4. Verify login works with new password
    login_data = {
        "username": signup_data["email"],
        "password": "brand-new-password-999"
    }
    response = client.post("/api/v1/auth/login", data=login_data)
    assert response.status_code == 200
