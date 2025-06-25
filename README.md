# Course Creation AI

This project is a Flask-based web application that uses AI to assist in creating courses. It allows users to generate course descriptions, maps, and topic plans.

## Installation

1.  Clone the repository:
    ```bash
    git clone https://github.com/your-username/your-repository-name.git
    ```
2.  Install the dependencies:
    ```bash
    pip install -r requirements.txt
    ```
3.  Create a `.env` file in the root directory and add your OpenAI API key:
    ```
    OPENAI_API_KEY=your-api-key
    ```

## Usage

To run the application, use the following command:

```bash
python wsgi.py
```

The application will be available at `http://localhost:5001`.

## Technologies Used

*   **Flask**: A micro web framework for Python.
*   **OpenAI API**: Used for generating course content.
*   **Docker**: For containerizing the application.
