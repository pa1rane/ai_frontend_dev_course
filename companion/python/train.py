from sklearn.pipeline import make_pipeline
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report
from joblib import dump
from pathlib import Path
X = ["refund invoice", "billing payment", "charge card", "payment failed", "invoice amount", "wrong charge", "refund request", "pay bill",
     "app crashes", "login error", "server down", "reset password", "screen frozen", "app not loading", "network error", "bug report"]
y = ["billing"]*8 + ["technical"]*8
def fit_model():
    train, test, y_train, y_test = train_test_split(X, y, test_size=.25, random_state=42, stratify=y)
    model = make_pipeline(TfidfVectorizer(), LogisticRegression())
    model.fit(train, y_train)
    print(classification_report(y_test, model.predict(test), zero_division=0))
    return model
if __name__ == "__main__":
    dump(fit_model(), Path(__file__).with_name("model.joblib"))
