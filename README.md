# MealSync – AI-Powered Meal Recommendation Platform

##  Overview
**MealSync** is a web application that combines **personalized meal planning** with **social networking features**.  
At its core, the system integrates a **Reinforcement Learning (RL)** model based on **Q-learning**, capable of generating daily meal plans tailored to different nutritional profiles and caloric goals.  

The platform allows users to:
- Generate **AI-driven meal recommendations**.
- Share their meals through posts, comments, and likes.
- Connect with friends and explore their nutritional habits.
- Track **nutritional statistics** in an interactive interface.  

This project was developed as part of my **Bachelor’s thesis in Computer Science** at *Babeș-Bolyai University, Cluj-Napoca*.

---

##  Key Features
- **Intelligent Meal Recommendations**  
  - Offline-trained Q-learning agents for 5 nutritional profiles: *low-carb, high-protein, pescatarian, vegan, poultry*.  
  - Meal plans consist of **4 meals/day**, optimized to minimize deviation from caloric targets.  
  - Recipes are preprocessed and filtered to ensure coherence and nutritional validity.  

- **Social Functionality**  
  - Post meals, add comments, and give likes.  
  - Build friendships and stay motivated by observing peers’ habits.  

- **Nutritional Insights**  
  - Automatic computation of macronutrients and caloric balance.  
  - Personalized statistics per user.  

- **Cross-Platform Application**  
  - **Backend:** FastAPI (Python), SQLAlchemy ORM, JWT authentication.  
  - **Frontend:** Ionic React, responsive design for web & mobile.  
  - **Database:** Relational schema with users, posts, meals, comments, likes, friendships, and recommendations.  

---

##  Reinforcement Learning Approach
- **Formulation:** The meal planning problem is modeled as a **Markov Decision Process (MDP)**.  
- **Algorithm:** Tabular **Q-learning** with ε-greedy exploration.  
- **Reward Function:** Penalizes deviation from caloric target; tested against alternative reward functions.  
- **Training Setup:**  
  - ~200k episodes per profile.  
  - Learning rate α = 0.1, exploration ε = 0.1.  
  - Training time: ~20 minutes/profile on CPU.  
- **Performance:**  
  - Achieved <30 kcal deviation across all nutritional profiles.  
  - Fast inference (< 10s per plan) via lookup from pre-trained Q-tables.  

---

## 🛠 Technologies Used
- **Backend:** FastAPI, SQLAlchemy, Pydantic, JWT  
- **Frontend:** Ionic React, TypeScript  
- **Database:** SQLite  
- **AI Model:** Python, Reinforcement Learning (Q-learning)  
- **Testing:** Pytest, Unittest + Mocking  

--

## 📊 Example
For a user with a **low-carb profile** and a **1300 kcal target**, the model generated:  

| Meal                         | Calories | Protein (g) | Carbs (g) |
|------------------------------|----------|-------------|-----------|
| Grilled Chicken Caesar Salad | 360      | 27.0        | 36.0      |
| Vegetable Stir-Fry with Tofu | 256      | 19.2        | 25.6      |
| Avocado Toast with Egg       | 346      | 25.9        | 34.6      |
| Eggplant Lasagna             | 338      | 25.3        | 33.8      |
| **Total**                    | **1300** | **97.5**    | **130.0** |

