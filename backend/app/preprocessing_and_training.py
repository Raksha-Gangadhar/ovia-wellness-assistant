import pandas as pd
from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import classification_report, accuracy_score
from xgboost import XGBClassifier
from imblearn.over_sampling import SMOTE
import joblib
import os


# 1. Load the PCOS datasets (assuming the paths are correct)
pcos_data_path_1 = r'C:\Users\raksh\OneDrive\Documents\Ovia\backend\app\data\31625420_PCOS DATA.xlsx'
pcos_data_path_2 = r'C:\Users\raksh\OneDrive\Documents\Ovia\backend\app\data\31627232_PCOS DATA.xlsx'


# Read data from Excel files
pcos_df_1 = pd.read_excel(pcos_data_path_1)
pcos_df_2 = pd.read_excel(pcos_data_path_2)


# Combine both dataframes
pcos_df = pd.concat([pcos_df_1, pcos_df_2], ignore_index=True)


# 2. Preprocessing: Handle missing values
pcos_df = pcos_df.dropna()  # Drop rows with missing values (or use imputation if necessary)


# 3. Feature engineering: Create a target variable `PCOS_risk` (1 for irregular cycles, 0 for regular cycles)
pcos_df['PCOS_risk'] = pcos_df['MC'].apply(lambda x: 1 if x == 2 else 0)  # Assign 1 for irregular cycles, 0 for regular


# 4. Feature selection: Select relevant features for training
X = pcos_df[['Age', 'FH', 'LH', 'FSH', 'AMH', 'BMI', 'TT ng/dL']]  # Features
y = pcos_df['PCOS_risk']  # Target column


# 5. Split the data into training and testing sets (70% train, 30% test)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=42)


# 6. Data scaling: Standardize the data (PCOS-specific scaler)
pcos_scaler = StandardScaler()
X_train_scaled = pcos_scaler.fit_transform(X_train)
X_test_scaled = pcos_scaler.transform(X_test)


# 7. Apply SMOTE to handle class imbalance (important for imbalanced datasets)
smote = SMOTE(random_state=42)
X_train_resampled, y_train_resampled = smote.fit_resample(X_train_scaled, y_train)


# 8. Model training: Using XGBoost with hyperparameter tuning
xgb = XGBClassifier(random_state=42, eval_metric='logloss')


# Hyperparameter grid for tuning
param_grid = {
    'learning_rate': [0.01, 0.1, 0.2],
    'max_depth': [3, 5, 7],
    'n_estimators': [100, 200, 300],
    'subsample': [0.8, 0.9, 1.0],
}


# 9. Perform Grid Search for hyperparameter tuning
grid_search = GridSearchCV(estimator=xgb, param_grid=param_grid, cv=3, verbose=0, n_jobs=-1, scoring='accuracy')
grid_search.fit(X_train_resampled, y_train_resampled)


# Best hyperparameters
print(f"Best parameters for PCOS model: {grid_search.best_params_}")


# 10. Model evaluation: Get the best model from grid search and evaluate
best_model = grid_search.best_estimator_
y_pred = best_model.predict(X_test_scaled)


# 11. Print classification report for the PCOS model
print("\nPCOS Model Classification Report:")
print(classification_report(y_test, y_pred))


# ---------------------------------------
# 12. Load the Thyroid dataset
thyroid_data_path = r'C:\Users\raksh\OneDrive\Documents\Ovia\backend\app\data\thyroid+disease\new-thyroid.data'
thyroid_df = pd.read_csv(thyroid_data_path, header=None, names=['Class', 'Age', 'TSH', 'T3', 'T4U', 'Fti'])


# Step 13: Handle missing values by filling with median for numerical columns
thyroid_df_filled = thyroid_df.fillna(thyroid_df.median())


# Step 14: Map the target classes to the expected range (0, 1, 2)
y_thyroid = thyroid_df_filled['Class'].map({1: 0, 2: 1, 3: 2})  # Remap class 1, 2, 3 to 0, 1, 2


# Step 15: Feature selection for Thyroid dataset
X_thyroid = thyroid_df_filled[['Age', 'TSH', 'T3', 'T4U', 'Fti']]  # Features


# Step 16: Scale the thyroid dataset features (Thyroid-specific scaler)
thyroid_scaler = StandardScaler()
X_thyroid_scaled = thyroid_scaler.fit_transform(X_thyroid)


# Step 17: Split the thyroid data into train and test sets (70% train, 30% test)
X_train_thyroid, X_test_thyroid, y_train_thyroid, y_test_thyroid = train_test_split(X_thyroid_scaled, y_thyroid, test_size=0.3, random_state=42)


# Step 18: Train the XGBoost model for thyroid prediction
model_thyroid = XGBClassifier(random_state=42, eval_metric='logloss')
model_thyroid.fit(X_train_thyroid, y_train_thyroid)


# Step 19: Evaluate the model for thyroid disease
y_pred_thyroid = model_thyroid.predict(X_test_thyroid)
print("\nThyroid Model Classification Report:")
print(classification_report(y_test_thyroid, y_pred_thyroid))


# ---------------------------------------
# 19. Load the FedCycle dataset
fed_cycle_data_path = r'C:\Users\raksh\OneDrive\Documents\Ovia\backend\app\data\FedCycleData071012 (2).csv'
fed_cycle_df = pd.read_csv(fed_cycle_data_path)


# 20. Preprocess the FedCycle data: Handle missing values and convert columns
numeric_columns = ['Age', 'Height', 'Weight', 'BMI', 'CycleNumber', 'LengthofCycle', 'MeanCycleLength', 'EstimatedDayofOvulation', 'LengthofLutealPhase']
for col in fed_cycle_df.columns:
    if fed_cycle_df[col].dtype == 'object':  # Non-numeric columns
        fed_cycle_df[col] = pd.to_numeric(fed_cycle_df[col], errors='coerce')  # Coerce invalid entries to NaN


fed_cycle_df_filled = fed_cycle_df.fillna(fed_cycle_df[numeric_columns].median())  # Impute missing values with median


# 21. Feature selection for FedCycle dataset
X_fed_cycle = fed_cycle_df_filled[['Age', 'Height', 'Weight', 'BMI', 'CycleNumber', 'LengthofCycle', 
                                   'MeanCycleLength', 'EstimatedDayofOvulation', 'LengthofLutealPhase']]  # Features
y_fed_cycle = fed_cycle_df_filled['CycleWithPeakorNot']  # Target variable (binary classification: Peak or Not)


# 22. Split the FedCycle data into training and testing sets (70% train, 30% test)
X_train_fed_cycle, X_test_fed_cycle, y_train_fed_cycle, y_test_fed_cycle = train_test_split(X_fed_cycle, y_fed_cycle, test_size=0.3, random_state=42)


# 23. Data scaling for FedCycle dataset (FedCycle-specific scaler)
fedcycle_scaler = StandardScaler()
X_train_fed_cycle_scaled = fedcycle_scaler.fit_transform(X_train_fed_cycle)
X_test_fed_cycle_scaled = fedcycle_scaler.transform(X_test_fed_cycle)


# 24. Train the FedCycle model with XGBoost
model_fed_cycle = XGBClassifier(random_state=42, eval_metric='logloss')
model_fed_cycle.fit(X_train_fed_cycle_scaled, y_train_fed_cycle)


# 25. Evaluate the FedCycle model
y_pred_fed_cycle = model_fed_cycle.predict(X_test_fed_cycle_scaled)
print("\nFedCycle Model Classification Report:")
print(classification_report(y_test_fed_cycle, y_pred_fed_cycle))


# 26. Optionally, adjust the decision threshold for better recall (if needed)
y_pred_fed_cycle_proba = model_fed_cycle.predict_proba(X_test_fed_cycle_scaled)[:, 1]
y_pred_fed_cycle_threshold_adjusted = (y_pred_fed_cycle_proba > 0.4).astype(int)  # Lower threshold for recall improvement


print("\nFedCycle Model (Threshold Adjusted) Classification Report:")
print(classification_report(y_test_fed_cycle, y_pred_fed_cycle_threshold_adjusted))


# Create models directory
os.makedirs('models', exist_ok=True)


# Save PCOS model and ITS OWN scaler
joblib.dump(best_model, 'models/pcos_model.pkl')
joblib.dump(pcos_scaler, 'models/pcos_scaler.pkl')
print("✅ PCOS model and scaler saved!")


# Save Thyroid model and ITS OWN scaler
joblib.dump(model_thyroid, 'models/thyroid_model.pkl')
joblib.dump(thyroid_scaler, 'models/thyroid_scaler.pkl')
print("✅ Thyroid model and scaler saved!")


# Save FedCycle model and ITS OWN scaler
joblib.dump(model_fed_cycle, 'models/fedcycle_model.pkl')
joblib.dump(fedcycle_scaler, 'models/fedcycle_scaler.pkl')
print("✅ FedCycle model and scaler saved!")


print("\n🎉 All models saved successfully in 'models/' directory!")
