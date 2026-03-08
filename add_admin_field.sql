-- Add IsAdmin Role to Customers Table
ALTER TABLE Customers ADD IsAdmin BIT NOT NULL DEFAULT 0;

-- Optional: Force Customer 1 to be an Admin for immediate testing
UPDATE Customers SET IsAdmin = 1 WHERE CustomerID = 1;
