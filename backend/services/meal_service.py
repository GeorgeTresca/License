import json
from sqlalchemy.orm import Session
from RL.utils_model.calories_config import CALORIE_RANGES
from RL.utils_model.recommend_meals import recommend_meals
from schemas.meal import MealResponse
from schemas.meal_recommendation import MealRecommendationResponse

BASE_URL = "http://localhost:8000"


class MealService:
    def __init__(self, meal_repo, meal_recommendation_repo):
        self.meal_repo = meal_repo
        self.meal_recommendation_repo = meal_recommendation_repo

    def get_meal_recommendations(self, user_id: int, profile: str, target_calories: int) -> MealRecommendationResponse:
        """
        Generează o recomandare de mese pentru un utilizator pe baza profilului alimentar și a numărului de calorii țintă.
        Salvează recomandarea în baza de date și returnează structura care conține mesele rezultate.

        :param user_id: ID-ul utilizatorului care solicită recomandarea.
        :param profile: Tipul de profil alimentar (ex: 'high-protein', 'vegan').
        :param target_calories: Numărul țintă de calorii pentru recomandare.
        :return: Obiect de tip MealRecommendationResponse cu detalii despre mesele recomandate.
        :raises ValueError: dacă profilul sau numărul de calorii nu este valid, sau dacă nu există mese recomandate.
        """

        if profile not in CALORIE_RANGES:
            raise ValueError(f"Invalid profile '{profile}'. Allowed: {list(CALORIE_RANGES.keys())}")
        if target_calories not in CALORIE_RANGES[profile]:
            raise ValueError(f"Invalid calorie target '{target_calories}' for {profile}. "
                             f"Allowed: {list(CALORIE_RANGES[profile])}")

        recommended_meals = recommend_meals(profile, target_calories)
        if not recommended_meals:
            raise ValueError(f"No recommendations available for {profile} at {target_calories} kcal.")

        meal_ids = [meal.id for meal in recommended_meals]
        saved = self.meal_recommendation_repo.create_recommendation(user_id, profile, target_calories, meal_ids)

        return MealRecommendationResponse(
            id=saved.id,
            user_id=saved.user_id,
            profile_type=saved.profile_type,
            target_calories=saved.target_calories,
            meals=[self._serialize_meal(m) for m in saved.meals]
        )

    def get_user_meal_recommendations(self, user_id: int):
        """
        Returnează toate recomandările de mese existente pentru un anumit utilizator.

        :param user_id: ID-ul utilizatorului.
        :return: Listă de obiecte MealRecommendationResponse pentru utilizator.
        """
        recommendations = self.meal_recommendation_repo.get_user_recommendations(user_id)
        return [
            MealRecommendationResponse(
                id=rec.id,
                user_id=rec.user_id,
                profile_type=rec.profile_type,
                target_calories=rec.target_calories,
                meals=[self._serialize_meal(m) for m in rec.meals]
            )
            for rec in recommendations
        ]

    def delete_meal_recommendation(self, user_id: int, recommendation_id: int):
        """
        Șterge o recomandare de mese asociată unui utilizator.

        :param user_id: ID-ul utilizatorului.
        :param recommendation_id: ID-ul recomandării care trebuie ștearsă.
        :return: Dicționar cu mesaj de confirmare.
        :raises ValueError: dacă recomandarea nu a fost găsită sau nu aparține utilizatorului.
        """
        deleted = self.meal_recommendation_repo.delete_recommendation(user_id, recommendation_id)
        if not deleted:
            raise ValueError(f"Meal recommendation with ID {recommendation_id} not found for user {user_id}.")
        return {"message": "Meal recommendation deleted successfully"}

    def _serialize_meal(self, meal):
        """
        Transformă un obiect Meal într-un răspuns serializat pentru API,
        ajustând URL-ul pozei și procesând ingredientele.

        :param meal: Obiectul Meal de serializat.
        :return: Obiect MealResponse cu datele formatate.
        """
        photo_url = meal.photo_url
        if photo_url and not photo_url.startswith("http"):
            photo_url = f"{BASE_URL}{photo_url}"

        return MealResponse(
            id=meal.id,
            name=meal.name,
            calories=meal.calories,
            protein=meal.protein,
            carbs=meal.carbs,
            fats=meal.fats,
            photo_url=photo_url,
            ingredients=json.loads(meal.ingredients) if isinstance(meal.ingredients, str) else meal.ingredients
        )
