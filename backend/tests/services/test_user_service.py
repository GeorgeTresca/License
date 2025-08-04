
import unittest
from unittest.mock import MagicMock, patch
from services.user_service import UserService
from io import BytesIO


class TestUserService(unittest.TestCase):
    def setUp(self):
        self.user_repo = MagicMock()
        self.service = UserService(self.user_repo)

    def test_register_user_email_taken(self):
        self.user_repo.get_user_by_email.return_value = MagicMock()
        with self.assertRaises(ValueError, msg="email exists"):
            self.service.register_user("geo", "g@g.com", "pass", file=None)

    def test_register_user_username_taken(self):
        self.user_repo.get_user_by_email.return_value = None
        self.user_repo.get_user_by_username.return_value = MagicMock()
        with self.assertRaises(ValueError, msg="username taken"):
            self.service.register_user("geo", "g@g.com", "pass", file=None)

    @patch("services.user_service.shutil.copyfileobj")
    @patch("services.user_service.os.path.exists")
    def test_register_user_success(self, mock_exists, mock_copy):
        self.user_repo.get_user_by_email.return_value = None
        self.user_repo.get_user_by_username.return_value = None

        new_user = MagicMock(id=1)
        self.user_repo.create_user.return_value = new_user
        self.user_repo.update_profile_picture.return_value = new_user
        mock_exists.return_value = False

        mock_file = MagicMock()
        mock_file.filename = "pic.jpg"
        mock_file.file = BytesIO(b"data")

        result = self.service.register_user("geo", "g@g.com", "pass", mock_file)

        self.assertEqual(result.id, 1)
        mock_copy.assert_called_once()

    @patch("services.user_service.verify_password")
    def test_authenticate_user_success(self, mock_verify):
        user = MagicMock(password_hash="hash")
        self.user_repo.get_user_by_email.return_value = user
        mock_verify.return_value = True

        result = self.service.authenticate_user("email", "pw")
        self.assertEqual(result, user)

    @patch("services.user_service.verify_password")
    def test_authenticate_user_invalid_email(self, mock_verify):
        self.user_repo.get_user_by_email.return_value = None
        mock_verify.return_value = False

        with self.assertRaises(ValueError, msg="Invalid credentials"):
            self.service.authenticate_user("email", "pw")

    @patch("services.user_service.verify_password")
    def test_authenticate_user_invalid_password(self, mock_verify):
        user = MagicMock(password_hash="hash")
        self.user_repo.get_user_by_email.return_value = user
        mock_verify.return_value = False

        with self.assertRaises(ValueError, msg="Invalid credentials"):
            self.service.authenticate_user("email", "wrongpw")

    def test_get_username_by_id_success(self):
        user = MagicMock(username="geo")
        self.user_repo.get_user_by_id.return_value = user

        result = self.service.get_username_by_id(1)
        self.assertEqual(result, "geo")

    def test_get_username_by_id_not_found(self):
        self.user_repo.get_user_by_id.return_value = None
        with self.assertRaises(ValueError, msg="User not found"):
            self.service.get_username_by_id(1)

    def test_search_users(self):
        self.user_repo.search_users.return_value = ["u1"]
        result = self.service.search_users("geo")
        self.assertEqual(result, ["u1"])
        self.user_repo.search_users.assert_called_once_with("geo")

    def test_get_user_by_username(self):
        user = MagicMock()
        self.user_repo.get_user_by_username.return_value = user
        result = self.service.get_user_by_username("geo")
        self.assertEqual(result, user)

    def test_validate_file_valid(self):
        file = MagicMock()
        file.filename = "photo.jpg"
        file.file.tell.return_value = 1000
        file.file.seek.side_effect = lambda *args: None
        try:
            self.service._validate_file(file)
        except Exception:
            self.fail("_validate_file should not raise")

    def test_validate_file_invalid_format(self):
        file = MagicMock()
        file.filename = "photo.gif"
        with self.assertRaises(ValueError, msg="invalid format"):
            self.service._validate_file(file)

    def test_validate_file_too_large(self):
        file = MagicMock()
        file.filename = "image.png"
        file.file.tell.return_value = 3 * 1024 * 1024
        file.file.seek.side_effect = lambda *args: None
        with self.assertRaises(ValueError, msg="too large"):
            self.service._validate_file(file)

    @patch("services.user_service.shutil.copyfileobj")
    @patch("services.user_service.os.path.exists")
    def test_save_profile_picture_success(self, mock_exists, mock_copy):
        file = MagicMock()
        file.filename = "pic.png"
        file.file = BytesIO(b"data")
        mock_exists.return_value = False

        result = self.service._save_profile_picture(user_id=7, file=file)
        self.assertEqual(result, "/profile_pictures/7.png")
        mock_copy.assert_called_once()

    @patch("services.user_service.shutil.copyfileobj")
    @patch("services.user_service.os.remove")
    @patch("services.user_service.os.path.exists")
    def test_save_profile_picture_overwrites_existing(self, mock_exists, mock_remove, mock_copy):
        file = MagicMock()
        file.filename = "avatar.jpg"
        file.file = BytesIO(b"data")

        mock_exists.return_value = True

        result = self.service._save_profile_picture(user_id=10, file=file)

        self.assertEqual(result, "/profile_pictures/10.jpg")
        mock_exists.assert_called_once()
        mock_remove.assert_called_once_with("static/profile_pictures/10.jpg")
        mock_copy.assert_called_once()

