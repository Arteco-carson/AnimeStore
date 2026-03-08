-- Create the Customer Table
CREATE TABLE Customers (
    CustomerID INT IDENTITY(1,1) PRIMARY KEY,
    Alias NVARCHAR(100) NOT NULL UNIQUE,
    Email NVARCHAR(255) NOT NULL UNIQUE,
    PasscodeHash NVARCHAR(255) NOT NULL,
    FirstName NVARCHAR(100) NOT NULL,
    LastName NVARCHAR(100) NOT NULL,
    Address1 NVARCHAR(255) NOT NULL,
    Address2 NVARCHAR(255),
    Address3 NVARCHAR(255),
    City NVARCHAR(100) NOT NULL,
    County NVARCHAR(100),
    Country NVARCHAR(100) NOT NULL,
    Postcode NVARCHAR(20) NOT NULL,
    MobileNumber NVARCHAR(20) NOT NULL,
    AvatarData NVARCHAR(MAX),
    XP INT NOT NULL DEFAULT 0, -- For the Limit Break Loyalty Programme
    RankName NVARCHAR(50) DEFAULT 'Rookie',
    JoinDate DATETIME2 NOT NULL DEFAULT GETDATE()
);

-- Create the Figures Table (Products)
CREATE TABLE Figures (
    FigureID INT IDENTITY(1,1) PRIMARY KEY,
    Name NVARCHAR(255) NOT NULL,
    Series NVARCHAR(255) NOT NULL,
    Price DECIMAL(10, 2) NOT NULL,
    ImageUrl NVARCHAR(1000) NOT NULL,
    SFX NVARCHAR(50), -- E.g., ドドン!
    StockLevel INT NOT NULL DEFAULT 0,
    IsActive BIT NOT NULL DEFAULT 1
);

-- Create the Orders Table
CREATE TABLE Orders (
    OrderID INT IDENTITY(1,1) PRIMARY KEY,
    CustomerID INT NOT NULL,
    OrderDate DATETIME2 NOT NULL DEFAULT GETDATE(),
    TotalAmount DECIMAL(10, 2) NOT NULL,
    Status NVARCHAR(50) NOT NULL DEFAULT 'Completed', -- e.g., Pending, Completed, Cancelled
    CONSTRAINT FK_Orders_Customers FOREIGN KEY (CustomerID)
        REFERENCES Customers(CustomerID)
);

-- Create the OrderItems Table (Linking Orders to Figures or Apparel)
CREATE TABLE OrderItems (
    OrderItemID INT IDENTITY(1,1) PRIMARY KEY,
    OrderID INT NOT NULL,
    FigureID INT NULL,
    ApparelID INT NULL,
    Quantity INT NOT NULL DEFAULT 1,
    PurchasePrice DECIMAL(10, 2) NOT NULL, -- To lock in the price at the time of purchase
    CONSTRAINT FK_OrderItems_Orders FOREIGN KEY (OrderID)
        REFERENCES Orders(OrderID) ON DELETE CASCADE,
    CONSTRAINT FK_OrderItems_Figures FOREIGN KEY (FigureID)
        REFERENCES Figures(FigureID),
    CONSTRAINT FK_OrderItems_Apparel FOREIGN KEY (ApparelID)
        REFERENCES Apparel(ApparelID),
    CONSTRAINT CHK_OrderItems_Product CHECK (
        (FigureID IS NOT NULL AND ApparelID IS NULL) OR 
        (FigureID IS NULL AND ApparelID IS NOT NULL)
    )
);

-- Create the Apparel Table (Merchandise)
CREATE TABLE Apparel (
    ApparelID INT IDENTITY(1,1) PRIMARY KEY,
    Name NVARCHAR(255) NOT NULL,
    Category NVARCHAR(100) NOT NULL, -- e.g. T-Shirt, Hoodie, Jacket
    Price DECIMAL(10, 2) NOT NULL,
    ImageUrl NVARCHAR(1000) NOT NULL,
    Description NVARCHAR(MAX),
    StockLevel INT NOT NULL DEFAULT 0,
    IsActive BIT NOT NULL DEFAULT 1
);
