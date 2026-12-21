"""Task privacy and listing (US-004)."""

import secrets

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user


def _login(client: TestClient, db_session: Session, email: str) -> dict[str, str]:
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)
    login = client.post("/auth/login", json={"email": email, "password": pw})
    assert login.status_code == 200, login.text
    tok = login.json()["token"]
    return {"Authorization": f"Bearer {tok}"}


def _create(client: TestClient, headers: dict[str, str], payload: dict, done: bool = False) -> dict:
    created = client.post("/tasks", json=payload, headers=headers)
    assert created.status_code == 201, created.text
    task = created.json()
    if done:
        patched = client.patch(f"/tasks/{task['id']}", json={"isDone": True}, headers=headers)
        assert patched.status_code == 200, patched.text
        task = patched.json()
    return task


def _titles(response) -> list[str]:
    assert response.status_code == 200, response.text
    return [item["title"] for item in response.json()]


def _carol_and_dave(client: TestClient, db_session: Session):
    carol = _login(client, db_session, "carol@example.com")
    dave = _login(client, db_session, "dave@example.com")
    _create(client, carol, {"title": "Carol groceries", "dueDate": "2030-06-08"})
    _create(client, carol, {"title": "Carol dentist"})
    t4201 = _create(
        client,
        dave,
        {"title": "Dave taxes", "notes": "Gather receipts", "dueDate": "2030-06-20"},
    )
    _create(client, dave, {"title": "Dave gym"}, done=True)
    return carol, dave, t4201


def _assert_taxes_unchanged(client: TestClient, dave: dict[str, str], task_id: str) -> None:
    found = client.get(f"/tasks/{task_id}", headers=dave)
    assert found.status_code == 200, found.text
    body = found.json()
    assert body["title"] == "Dave taxes"
    assert body["notes"] == "Gather receipts"
    assert body["dueDate"] == "2030-06-20"
    assert body["done"] is False


def test_tc077_carols_task_list_holds_only_carols_tasks(
    client: TestClient, db_session: Session
) -> None:
    carol, _dave, _t = _carol_and_dave(client, db_session)

    listed = client.get("/tasks", headers=carol)

    titles = _titles(listed)
    assert sorted(titles) == ["Carol dentist", "Carol groceries"]


def test_tc079_daves_filtered_list_holds_only_daves_tasks(
    client: TestClient, db_session: Session
) -> None:
    _carol, dave, _t = _carol_and_dave(client, db_session)

    done = client.get("/tasks", params={"status": "done"}, headers=dave)
    open_ = client.get("/tasks", params={"status": "open"}, headers=dave)

    assert _titles(done) == ["Dave gym"]
    assert _titles(open_) == ["Dave taxes"]


def test_tc080_carol_cannot_view_daves_task_by_its_identifier(
    client: TestClient, db_session: Session
) -> None:
    carol, dave, t4201 = _carol_and_dave(client, db_session)

    refused = client.get(f"/tasks/{t4201['id']}", headers=carol)

    assert refused.status_code == 404, refused.text
    assert "Dave taxes" not in refused.text
    assert "Gather receipts" not in refused.text
    _assert_taxes_unchanged(client, dave, t4201["id"])


def test_tc081_carol_cannot_edit_daves_task(client: TestClient, db_session: Session) -> None:
    carol, dave, t4201 = _carol_and_dave(client, db_session)

    refused = client.patch(
        f"/tasks/{t4201['id']}", json={"title": "Hacked by Carol"}, headers=carol
    )

    assert refused.status_code == 404, refused.text
    _assert_taxes_unchanged(client, dave, t4201["id"])


def test_tc082_carol_cannot_mark_daves_task_done(client: TestClient, db_session: Session) -> None:
    carol, dave, t4201 = _carol_and_dave(client, db_session)

    refused = client.patch(f"/tasks/{t4201['id']}", json={"isDone": True}, headers=carol)

    assert refused.status_code == 404, refused.text
    _assert_taxes_unchanged(client, dave, t4201["id"])


def test_tc083_carol_cannot_delete_daves_task(client: TestClient, db_session: Session) -> None:
    carol, dave, t4201 = _carol_and_dave(client, db_session)

    refused = client.delete(f"/tasks/{t4201['id']}", headers=carol)

    assert refused.status_code == 404, refused.text
    _assert_taxes_unchanged(client, dave, t4201["id"])


def test_tc065_logged_in_user_gets_own_tasks_with_title_due_date_and_done_status(
    client: TestClient, db_session: Session
) -> None:
    carla = _login(client, db_session, "carla@example.com")
    _create(client, carla, {"title": "Renew passport", "dueDate": "2030-04-20"})
    _create(client, carla, {"title": "Submit tax form", "dueDate": "2030-05-01"})
    _create(client, carla, {"title": "Order flowers"}, done=True)

    listed = client.get("/tasks", headers=carla)

    assert listed.status_code == 200, listed.text
    by_title = {item["title"]: item for item in listed.json()}
    assert len(listed.json()) == 3
    assert by_title["Renew passport"]["dueDate"] == "2030-04-20"
    assert by_title["Renew passport"]["done"] is False
    assert by_title["Submit tax form"]["dueDate"] == "2030-05-01"
    assert by_title["Submit tax form"]["done"] is False
    assert by_title["Order flowers"]["dueDate"] is None
    assert by_title["Order flowers"]["done"] is True


def test_tc068_task_list_is_refused_without_a_session(client: TestClient) -> None:
    response = client.get("/tasks")

    assert response.status_code == 401, response.text


def test_tc069_user_with_no_tasks_gets_an_empty_list(
    client: TestClient, db_session: Session
) -> None:
    carla = _login(client, db_session, "carla@example.com")
    ethan = _login(client, db_session, "ethan@example.com")
    for title in ("Renew passport", "Submit tax form", "Order flowers"):
        _create(client, carla, {"title": title})

    listed = client.get("/tasks", headers=ethan)

    assert listed.status_code == 200, listed.text
    assert listed.json() == []


def _carla_four(client: TestClient, db_session: Session) -> dict[str, str]:
    carla = _login(client, db_session, "carla@example.com")
    _create(client, carla, {"title": "Email landlord"})
    _create(client, carla, {"title": "Book dentist"})
    _create(client, carla, {"title": "File taxes"}, done=True)
    _create(client, carla, {"title": "Pay electricity"}, done=True)
    return carla


def test_tc049_not_done_filter_returns_only_not_done_tasks(
    client: TestClient, db_session: Session
) -> None:
    carla = _carla_four(client, db_session)

    listed = client.get("/tasks", params={"status": "open"}, headers=carla)

    assert sorted(_titles(listed)) == ["Book dentist", "Email landlord"]


def test_tc051_unknown_status_value_is_rejected(client: TestClient, db_session: Session) -> None:
    carla = _carla_four(client, db_session)

    response = client.get("/tasks", params={"status": "archived"}, headers=carla)

    assert response.status_code == 422, response.text


def test_tc052_filtered_list_needs_a_signed_in_user(client: TestClient) -> None:
    response = client.get("/tasks", params={"status": "open"})

    assert response.status_code == 401, response.text


def test_tc053_done_filter_returns_only_done_tasks(client: TestClient, db_session: Session) -> None:
    carla = _carla_four(client, db_session)

    listed = client.get("/tasks", params={"status": "done"}, headers=carla)

    assert sorted(_titles(listed)) == ["File taxes", "Pay electricity"]


def test_tc055_all_filter_returns_every_task_of_the_user_only(
    client: TestClient, db_session: Session
) -> None:
    carla = _carla_four(client, db_session)
    dev = _login(client, db_session, "dev@example.com")
    _create(client, dev, {"title": "Dev private task"})

    open_ = client.get("/tasks", params={"status": "open"}, headers=carla)
    all_ = client.get("/tasks", params={"status": "all"}, headers=carla)

    assert sorted(_titles(open_)) == ["Book dentist", "Email landlord"]
    assert sorted(_titles(all_)) == [
        "Book dentist",
        "Email landlord",
        "File taxes",
        "Pay electricity",
    ]


def test_tc057_tasks_are_listed_earliest_due_date_first_when_sorted_ascending(
    client: TestClient, db_session: Session
) -> None:
    sam = _login(client, db_session, "sam@example.com")
    _create(client, sam, {"title": "Submit tax form", "dueDate": "2030-03-20"})
    _create(client, sam, {"title": "Renew licence", "dueDate": "2030-03-05"})
    _create(client, sam, {"title": "Order cake", "dueDate": "2030-03-12"})

    listed = client.get("/tasks", params={"status": "all", "order": "asc"}, headers=sam)

    assert _titles(listed) == ["Renew licence", "Order cake", "Submit tax form"]


def test_tc059_tasks_without_a_due_date_come_last_when_sorted_ascending(
    client: TestClient, db_session: Session
) -> None:
    tina = _login(client, db_session, "tina@example.com")
    _create(client, tina, {"title": "Water plants"})
    _create(client, tina, {"title": "Call plumber", "dueDate": "2030-03-18"})
    _create(client, tina, {"title": "Tidy garage"})
    _create(client, tina, {"title": "Pay invoice", "dueDate": "2030-03-07"})

    listed = client.get("/tasks", params={"status": "all", "order": "asc"}, headers=tina)

    titles = _titles(listed)
    assert len(titles) == 4
    assert titles[:2] == ["Pay invoice", "Call plumber"]
    assert sorted(titles[2:]) == ["Tidy garage", "Water plants"]


def test_tc061_tasks_are_listed_latest_due_date_first_when_sorted_descending(
    client: TestClient, db_session: Session
) -> None:
    uma = _login(client, db_session, "uma@example.com")
    _create(client, uma, {"title": "Book dentist", "dueDate": "2030-03-09"})
    _create(client, uma, {"title": "Mow lawn"})
    _create(client, uma, {"title": "File expenses", "dueDate": "2030-03-25"})
    _create(client, uma, {"title": "Fix bike", "dueDate": "2030-03-16"})

    listed = client.get("/tasks", params={"status": "all", "order": "desc"}, headers=uma)

    assert _titles(listed) == ["File expenses", "Fix bike", "Book dentist", "Mow lawn"]


def test_tc063_status_filter_stays_applied_while_the_order_changes(
    client: TestClient, db_session: Session
) -> None:
    vic = _login(client, db_session, "vic@example.com")
    _create(client, vic, {"title": "Buy stamps", "dueDate": "2030-03-14"})
    _create(client, vic, {"title": "Email landlord", "dueDate": "2030-03-06"})
    _create(client, vic, {"title": "Pack boxes"})
    _create(client, vic, {"title": "Return books", "dueDate": "2030-03-03"}, done=True)
    _create(client, vic, {"title": "Cancel gym", "dueDate": "2030-03-22"}, done=True)

    asc = client.get("/tasks", params={"status": "open", "order": "asc"}, headers=vic)
    desc = client.get("/tasks", params={"status": "open", "order": "desc"}, headers=vic)

    assert _titles(asc) == ["Email landlord", "Buy stamps", "Pack boxes"]
    assert _titles(desc) == ["Buy stamps", "Email landlord", "Pack boxes"]


def test_tc086_every_action_the_guide_describes_works_as_a_new_user_would_follow_it(
    client: TestClient,
) -> None:
    email = "gina@example.com"
    pw = "Guide-" + secrets.token_urlsafe(12)

    signup = client.post("/auth/signup", json={"email": email, "password": pw})
    assert signup.status_code == 201, signup.text

    login = client.post("/auth/login", json={"email": email, "password": pw})
    assert login.status_code == 200, login.text
    tok = login.json()["token"]
    headers = {"Authorization": f"Bearer {tok}"}

    created = client.post("/tasks", json={"title": "Buy stamps"}, headers=headers)
    assert created.status_code == 201, created.text
    assert created.json()["done"] is False
    task_id = created.json()["id"]

    edited = client.patch(
        f"/tasks/{task_id}", json={"title": "Buy first-class stamps"}, headers=headers
    )
    assert edited.status_code == 200, edited.text
    assert edited.json()["title"] == "Buy first-class stamps"

    completed = client.patch(f"/tasks/{task_id}", json={"isDone": True}, headers=headers)
    assert completed.status_code == 200, completed.text
    assert completed.json()["done"] is True

    done = client.get("/tasks", params={"status": "done", "order": "asc"}, headers=headers)
    assert "Buy first-class stamps" in _titles(done)

    open_ = client.get("/tasks", params={"status": "open", "order": "desc"}, headers=headers)
    assert "Buy first-class stamps" not in _titles(open_)

    deleted = client.delete(f"/tasks/{task_id}", headers=headers)
    assert deleted.status_code in (200, 204), deleted.text

    final = client.get("/tasks", headers=headers)
    assert final.status_code == 200, final.text
    assert final.json() == []


def test_tc087_a_task_list_is_private_to_its_owner_as_the_guide_says(
    client: TestClient, db_session: Session
) -> None:
    hank = _login(client, db_session, "hank@example.com")
    gina2 = _login(client, db_session, "gina2@example.com")
    h1 = _create(client, hank, {"title": "Hank dentist visit"})

    gina_list = client.get("/tasks", headers=gina2)
    assert gina_list.status_code == 200, gina_list.text
    assert gina_list.json() == []

    gina_get = client.get(f"/tasks/{h1['id']}", headers=gina2)
    assert gina_get.status_code == 404, gina_get.text

    hank_list = client.get("/tasks", headers=hank)
    assert "Hank dentist visit" in _titles(hank_list)


def test_tc088_task_lists_cannot_be_read_without_signing_in(client: TestClient) -> None:
    response = client.get("/tasks")

    assert response.status_code == 401, response.text


def test_tc090_a_task_entered_by_mistake_can_be_removed_for_good(
    client: TestClient, db_session: Session
) -> None:
    ivy = _login(client, db_session, "ivy@example.com")
    created = _create(client, ivy, {"title": "Ivy lunch plan", "notes": "Sandwiches for Friday"})

    deleted = client.delete(f"/tasks/{created['id']}", headers=ivy)
    assert deleted.status_code in (200, 204), deleted.text

    found = client.get(f"/tasks/{created['id']}", headers=ivy)
    assert found.status_code == 404, found.text

    listed = client.get("/tasks", headers=ivy)
    assert listed.status_code == 200, listed.text
    assert listed.json() == []
