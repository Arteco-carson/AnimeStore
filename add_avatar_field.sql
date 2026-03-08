-- Add AvatarData field to the existing Customers table
ALTER TABLE Customers
ADD AvatarData NVARCHAR(MAX);
GO
