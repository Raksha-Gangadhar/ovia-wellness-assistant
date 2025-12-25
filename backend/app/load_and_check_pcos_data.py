import pandas as pd

# Update with the correct local paths to the datasets
pcos_data_path_1 = r'C:\Users\raksh\OneDrive\Documents\Ovia\backend\app\data\31625420_PCOS DATA.xlsx'
pcos_data_path_2 = r'C:\Users\raksh\OneDrive\Documents\Ovia\backend\app\data\31627232_PCOS DATA.xlsx'

# Load the first PCOS dataset
pcos_df_1 = pd.read_excel(pcos_data_path_1)

# Load the second PCOS dataset
pcos_df_2 = pd.read_excel(pcos_data_path_2)

# Display the first few rows of both datasets
print("Dataset 1: ")
print(pcos_df_1.head())

print("\nDataset 2: ")
print(pcos_df_2.head())

# Print the column names of both datasets to understand the structure
print("\nColumns in Dataset 1:")
print(pcos_df_1.columns)

print("\nColumns in Dataset 2:")
print(pcos_df_2.columns)
