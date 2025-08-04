
import unittest
from unittest.mock import Mock, patch, MagicMock
from types import SimpleNamespace
from services.meal_service import MealService
from schemas.meal_recommendation import MealRecommendationResponse
from RL.utils_model.calories_config import CALORIE_RANGES


class TestMealService(unittest.TestCase):
    def setUp(self):
        self.meal_repo = Mock()
        self.meal_rec_repo = Mock()
        self.service = MealService(self.meal_repo, self.meal_rec_repo)

    def test_invalid_profile(self):
        with self.assertRaises(ValueError, msg="Invalid profile should raise"):
            self.service.get_meal_recommendations(user_id=1, profile="invalid", target_calories=2000)

    def test_invalid_calories_for_profile(self):
        profile = list(CALORIE_RANGES.keys())[0]
        invalid_cal = 99999
        with self.assertRaises(ValueError, msg="Invalid calorie target should raise"):
            self.service.get_meal_recommendations(user_id=1, profile=profile, target_calories=invalid_cal)

    @patch("services.meal_service.recommend_meals")
    def test_no_recommendations(self, mock_recommend):
        profile = list(CALORIE_RANGES.keys())[0]
        target = CALORIE_RANGES[profile][0]
        mock_recommend.return_value = []

        with self.assertRaises(ValueError, msg="No recommendations should raise"):
            self.service.get_meal_recommendations(user_id=1, profile=profile, target_calories=target)

    @patch("services.meal_service.recommend_meals")
    def test_successful_recommendation(self, mock_recommend):
        profile = list(CALORIE_RANGES.keys())[0]
        target = CALORIE_RANGES[profile][0]

        meal = SimpleNamespace(
            id=1,
            name="Oatmeal",
            calories=300,
            protein=10,
            carbs=40,
            fats=5,
            photo_url="http://localhost:8000/image.jpg",
            ingredients='["oats","milk"]'
        )
        mock_recommend.return_value = [meal]

        saved_rec = SimpleNamespace(
            id=123,
            user_id=1,
            profile_type=profile,
            target_calories=target,
            meals=[meal]
        )

        self.meal_rec_repo.create_recommendation.return_value = saved_rec

        response = self.service.get_meal_recommendations(user_id=1, profile=profile, target_calories=target)

        self.assertIsInstance(response, MealRecommendationResponse)
        self.assertEqual(response.id, 123)
        self.assertEqual(response.profile_type, profile)
        self.assertEqual(response.user_id, 1)
        self.assertEqual(response.target_calories, target)
        self.assertEqual(len(response.meals), 1)

    def test_delete_meal_recommendation_success(self):
        self.meal_rec_repo.delete_recommendation.return_value = True

        result = self.service.delete_meal_recommendation(user_id=1, recommendation_id=42)
        self.assertEqual(result, {"message": "Meal recommendation deleted successfully"})

    def test_delete_meal_recommendation_not_found(self):
        self.meal_rec_repo.delete_recommendation.return_value = False
        with self.assertRaises(ValueError, msg="not found"):
            self.service.delete_meal_recommendation(user_id=1, recommendation_id=42)

    def test_get_user_meal_recommendations_success(self):
        meal = SimpleNamespace(
            id=1,
            name="Chicken",
            calories=300,
            protein=30,
            carbs=10,
            fats=10,
            photo_url="http://localhost:8000/chicken.jpg",
            ingredients='["chicken", "rice"]'
        )

        rec = SimpleNamespace(
            id=7,
            user_id=1,
            profile_type="omnivore",
            target_calories=1800,
            meals=[meal]
        )

        self.meal_rec_repo.get_user_recommendations.return_value = [rec]

        response = self.service.get_user_meal_recommendations(user_id=1)
        self.assertEqual(len(response), 1)
        self.assertEqual(response[0].meals[0].name, "Chicken")

    @patch("services.meal_service.recommend_meals")
    def test_get_meal_recommendations_with_list_ingredients(self, mock_recommend):
        profile = "poultry"
        target = CALORIE_RANGES[profile][0]

        meal = SimpleNamespace(
            id=1,
            name="Meal",
            calories=400,
            protein=30,
            carbs=50,
            fats=10,
            photo_url="http://localhost:8000/img.jpg",
            ingredients=["rice", "chicken"]
        )

        saved = SimpleNamespace(
            id=5,
            user_id=1,
            profile_type=profile,
            target_calories=target,
            meals=[meal]
        )

        mock_recommend.return_value = [meal]
        self.meal_rec_repo.create_recommendation.return_value = saved

        result = self.service.get_meal_recommendations(user_id=1, profile=profile, target_calories=target)
        self.assertIsInstance(result, MealRecommendationResponse)
        self.assertEqual(result.meals[0].ingredients, ["rice", "chicken"])


