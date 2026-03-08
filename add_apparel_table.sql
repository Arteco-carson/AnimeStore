-- Create the Apparel Table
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

-- Insert Dummy Data for standard Anime Apparel
INSERT INTO Apparel (Name, Category, Price, ImageUrl, Description, StockLevel)
VALUES 
('Goku "Kame" Kanji Premium Hoodie', 'Hoodie', 45.00, 'https://placehold.co/400x400/1a1a1a/ff6b00?text=Zenkai+Hoodie', 'Classic orange and blue heavy weight hoodie featuring the iconic turtle school emblem.', 25),
('Uchiha Clan Crest Vintage Wash T-Shirt', 'T-Shirt', 25.00, 'https://placehold.co/400x400/1a1a1a/e74c3c?text=Uchiha+Tee', 'Minimalist black tee with faded red Uchiha fan on the back. 100% cotton.', 50),
('Survey Corps Scout Regiment Jacket', 'Jacket', 85.00, 'https://placehold.co/400x400/8b5a2b/ffffff?text=Scout+Jacket', 'Authentic replica cropped jacket with embroidered Wings of Freedom insignias.', 10),
('Akatsuki Red Cloud Longsleeve', 'Longsleeve', 35.00, 'https://placehold.co/400x400/000000/e74c3c?text=Akatsuki+LS', 'Sleek black longsleeve with repeated red cloud pattern down both arms.', 30),
('Eva Unit-01 Graphic Tee', 'T-Shirt', 30.00, 'https://placehold.co/400x400/3e1a66/00ff00?text=Unit-01+Tee', 'Cyberpunk inspired neon green and purple print of the iconic mecha over a dark base.', 40);

-- Notify Complete
PRINT 'Apparel table successfully created and dummy stock injected!';
