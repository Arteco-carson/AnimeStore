-- Seed data for the Figures table in PingsAnime database
-- Make sure to run the schema.sql file first to create the table structure!

SET IDENTITY_INSERT Figures ON;

-- Clear existing data if you want to rerun this safely (Optional)
-- DELETE FROM Figures;

INSERT INTO Figures (FigureID, Name, Series, Price, ImageUrl, SFX, StockLevel, IsActive)
VALUES 
(1, 'Goku Super Saiyan Awakening', 'DRAGON BALL Z', 189.99, 'https://images.unsplash.com/photo-1606144042857-e170da0c3c6d?q=80&w=800&auto=format&fit=crop', 'ドドド!', 15, 1),
(2, 'Midoriya One For All 100%', 'MY HERO ACADEMIA', 145.50, 'https://images.unsplash.com/photo-1578351538356-9a21b34a66e6?q=80&w=800&auto=format&fit=crop', 'スマッシュ!', 8, 1),
(3, 'Tanjiro Hinokami Kagura', 'DEMON SLAYER', 210.00, 'https://images.unsplash.com/photo-1613374825997-6a1251323f49?q=80&w=800&auto=format&fit=crop', '斬!', 5, 1),
(4, 'Satoru Gojo Limitless', 'JUJUTSU KAISEN', 199.99, 'https://images.unsplash.com/photo-1542144616-1b0769418af4?q=80&w=600&auto=format&fit=crop', '無量空処', 12, 1),
(5, 'Levi Ackerman ODM Gear', 'ATTACK ON TITAN', 155.00, 'https://images.unsplash.com/photo-1594912061406-3829dc74fe8c?q=80&w=600&auto=format&fit=crop', 'シュバッ!', 20, 1),
(6, 'Naruto Sage Mode', 'NARUTO SHIPPUDEN', 175.50, 'https://images.unsplash.com/photo-159501538356-9a21b34a66e6?q=80&w=600&auto=format&fit=crop', 'ポン!', 0, 1), -- Out of stock example
(7, 'Edward Elric Transmutation', 'FULLMETAL ALCHEMIST', 160.00, 'https://images.unsplash.com/photo-1621478374422-35206faeddfb?q=80&w=800&auto=format&fit=crop', '錬成!', 6, 1),
(8, 'Luffy Gear 5', 'ONE PIECE', 250.00, 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?q=80&w=800&auto=format&fit=crop', 'ドン!', 3, 1)
;

SET IDENTITY_INSERT Figures OFF;

-- Print completion message
PRINT 'Seed data for Figures successfully inserted!';
