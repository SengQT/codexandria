import unittest

from myapp import create_app


class RoutesTest(unittest.TestCase):
    def test_home(self):
        response = create_app().test_client().get("/")
        self.assertEqual(response.status_code, 200)


if __name__ == "__main__":
    unittest.main()
