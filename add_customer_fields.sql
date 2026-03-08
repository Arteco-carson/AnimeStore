-- Add new fields to the existing Customers table
ALTER TABLE Customers
ADD 
    FirstName NVARCHAR(100) NOT NULL DEFAULT '',
    LastName NVARCHAR(100) NOT NULL DEFAULT '',
    Address1 NVARCHAR(255) NOT NULL DEFAULT '',
    Address2 NVARCHAR(255),
    Address3 NVARCHAR(255),
    City NVARCHAR(100) NOT NULL DEFAULT '',
    County NVARCHAR(100),
    Country NVARCHAR(100) NOT NULL DEFAULT '',
    Postcode NVARCHAR(20) NOT NULL DEFAULT '',
    MobileNumber NVARCHAR(20) NOT NULL DEFAULT '';
GO
