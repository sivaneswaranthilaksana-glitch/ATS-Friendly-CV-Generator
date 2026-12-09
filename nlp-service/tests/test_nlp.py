"""Unit tests for the Python NLP keyword extraction and CV-to-job matching engine."""

import unittest
from app.nlp_engine import clean_text, compare_cv_to_job, extract_canonical_terms, normalize_token


class NlpEngineTests(unittest.TestCase):
    def test_text_cleaning_strips_html_urls_and_emails(self):
        raw = "<p>Apply at hr@company.com or https://jobs.example.com for React.js & Node.js!</p>"
        cleaned = clean_text(raw)
        self.assertNotIn("<p>", cleaned)
        self.assertNotIn("hr@company.com", cleaned)
        self.assertNotIn("https://", cleaned)
        self.assertIn("react.js", cleaned)
        self.assertIn("node.js", cleaned)

    def test_synonym_normalisation(self):
        self.assertEqual(normalize_token("React.js"), "react")
        self.assertEqual(normalize_token("NodeJS"), "node")
        self.assertEqual(normalize_token("REST APIs"), "api")
        self.assertEqual(normalize_token("CI/CD"), "cicd")
        self.assertEqual(normalize_token(".NET"), "dotnet")
        self.assertEqual(normalize_token("ASP.NET"), "dotnet")

    def test_job_keyword_supplement_uses_repeated_terms_not_single_document_tfidf(self):
        from app.nlp_engine import extract_job_keywords

        keywords = extract_job_keywords(
            "Python Python Python Docker Docker communication teamwork internship requirements"
        )
        self.assertEqual(keywords[:2], ["python", "docker"])
        self.assertNotIn("internship", keywords)

    def test_keyword_matching_formula_and_missing_terms(self):
        cv_text = "Final-year ICT undergraduate skilled in React.js, Node.js, MongoDB, Python, and Git."
        cv_skills = ["React", "Node.js", "MongoDB", "Python", "Git"]
        job_desc = (
            "We are looking for a Software Engineering Intern with React.js, NodeJS, "
            "MongoDB, Docker, TypeScript, and unit testing experience."
        )

        result = compare_cv_to_job(cv_text=cv_text, cv_skills=cv_skills, job_description=job_desc)
        self.assertIn("react", result["matched_keywords"])
        self.assertIn("node", result["matched_keywords"])
        self.assertIn("mongodb", result["matched_keywords"])
        self.assertIn("docker", result["missing_keywords"])
        self.assertIn("typescript", result["missing_keywords"])
        self.assertIn("testing", result["missing_keywords"])

        expected_pct = round((result["matched_count"] / result["total_keywords"]) * 100)
        self.assertEqual(result["match_percentage"], expected_pct)


if __name__ == "__main__":
    unittest.main()
