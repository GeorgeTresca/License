import unittest

from tests.services.test_friend_service import TestFriendService
from tests.services.test_meal_service import TestMealService
from tests.services.test_post_service import TestPostService
from tests.services.test_user_service import TestUserService

def suite():
    loader = unittest.TestLoader()
    test_suite = unittest.TestSuite()

    test_suite.addTests(loader.loadTestsFromTestCase(TestFriendService))
    test_suite.addTests(loader.loadTestsFromTestCase(TestMealService))
    test_suite.addTests(loader.loadTestsFromTestCase(TestPostService))
    test_suite.addTests(loader.loadTestsFromTestCase(TestUserService))

    return test_suite

if __name__ == "__main__":
    runner = unittest.TextTestRunner(verbosity=2)
    runner.run(suite())
