
import os
import shutil
import uuid
from sqlalchemy.orm import Session
from app_utils.security import verify_password
from models.user import User
from schemas.user import UserResponse

BASE_URL = "http://localhost:8000"
UPLOAD_DIR = "static/profile_pictures/"
os.makedirs(UPLOAD_DIR, exist_ok=True)
MAX_FILE_SIZE = 2 * 1024 * 1024

class UserService:
    def __init__(self, user_repo):
        self.user_repo = user_repo

    def register_user(self, username: str, email: str, password: str, file):
        """
        Înregistrează un utilizator nou în sistem, verificând unicitatea emailului și a numelui de utilizator.
        În plus, imaginea de profil este salvată local.

        :param username: Numele de utilizator dorit.
        :param email: Adresa de email a utilizatorului.
        :param password: Parola aleasă.
        :param file: Fișierul imagine de profil.
        :return: Obiectul utilizator creat, actualizat cu URL-ul pozei de profil.
        :raises ValueError: dacă username-ul sau emailul sunt deja folosite,
                                    sau dacă fișierul atașat nu este valid.
        """
        if self.user_repo.get_user_by_email(email):
            raise ValueError("User with this email already exists.")
        if self.user_repo.get_user_by_username(username):
            raise ValueError("Username already taken.")

        new_user = self.user_repo.create_user(username, email, password)
        profile_url = self._save_profile_picture(new_user.id, file)
        new_user = self.user_repo.update_profile_picture(new_user.id, profile_url)
        return new_user

    def authenticate_user(self, email: str, password: str):
        """
        Autentifică un utilizator pe baza adresei de email și a parolei.

        :param email: Adresa de email folosită la înregistrare.
        :param password: Parola introdusă de utilizator.
        :return: Obiectul utilizatorului autentificat.
        :raises ValueError: dacă datele de autentificare nu sunt valide.
        """
        user = self.user_repo.get_user_by_email(email)
        if not user or not verify_password(password, user.password_hash):
            raise ValueError("Invalid credentials.")
        return user

    def get_username_by_id(self, user_id: int) -> str:
        """
        Returnează numele de utilizator asociat unui ID.

        :param user_id: ID-ul utilizatorului.
        :return: Numele de utilizator.
        :raises ValueError: dacă utilizatorul nu este găsit.
        """
        user = self.user_repo.get_user_by_id(user_id)
        if not user:
            raise ValueError("User not found.")
        return user.username

    def search_users(self, username: str):
        """
        Caută utilizatori ale căror nume de utilizator conțin un anumit substring.

        :param username: Substringul căutat în username-uri.
        :return: Listă de utilizatori care se potrivesc cu criteriul.
        """
        return self.user_repo.search_users(username)

    def get_user_by_username(self, username: str) -> User:
        """
        Returnează utilizatorul care are exact numele de utilizator specificat.

        :param username: Numele complet de utilizator căutat.
        :return: Obiectul utilizatorului.
        :raises ValueError: dacă utilizatorul nu este găsit.
        """
        return self.user_repo.get_user_by_username(username)

    def _validate_file(self, file):
        """
        Verifică dacă fișierul imagine atașat este valid (format JPG/JPEG/PNG și max. 2MB).

        :param file: Fișierul încărcat de utilizator.
        :raises ValueError: dacă formatul nu este acceptat sau fișierul este prea mare.
        """
        if file.filename.split(".")[-1].lower() not in ["jpg", "jpeg", "png"]:
            raise ValueError("Invalid file format. Only JPG and PNG are allowed.")

        file.file.seek(0, os.SEEK_END)
        size = file.file.tell()
        file.file.seek(0)
        if size > MAX_FILE_SIZE:
            raise ValueError("File size must be less than 2MB.")

    def _save_profile_picture(self, user_id: int, file):
        """
        Salvează imaginea de profil a utilizatorului, înlocuind eventualul fișier existent.

        :param user_id: ID-ul utilizatorului.
        :param file: Fișierul imagine de profil.
        :return: Calea relativă către imaginea salvată (pentru a fi stocată în baza de date).
        """
        self._validate_file(file)
        ext = file.filename.split(".")[-1].lower()
        path = f"{UPLOAD_DIR}{user_id}.{ext}"

        if os.path.exists(path):
            os.remove(path)

        with open(path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        return f"/profile_pictures/{user_id}.{ext}"


