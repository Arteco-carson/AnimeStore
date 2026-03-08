-- Alter OrderItems table to allow mixed carts

-- 1. Drop the foreign key constraint on FigureID
ALTER TABLE OrderItems DROP CONSTRAINT FK_OrderItems_Figures;

-- 2. Alter the FigureID column to be NULLABLE
ALTER TABLE OrderItems ALTER COLUMN FigureID INT NULL;

-- 3. Add ApparelID column as NULLABLE
ALTER TABLE OrderItems ADD ApparelID INT NULL;

-- 4. Add the foreign key constraint back for FigureID
ALTER TABLE OrderItems ADD CONSTRAINT FK_OrderItems_Figures FOREIGN KEY (FigureID) REFERENCES Figures(FigureID);

-- 5. Add foreign key constraint for ApparelID
ALTER TABLE OrderItems ADD CONSTRAINT FK_OrderItems_Apparel FOREIGN KEY (ApparelID) REFERENCES Apparel(ApparelID);

-- 6. Add a check constraint to ensure one or the other is populated
ALTER TABLE OrderItems ADD CONSTRAINT CHK_OrderItems_Product CHECK (
    (FigureID IS NOT NULL AND ApparelID IS NULL) OR 
    (FigureID IS NULL AND ApparelID IS NOT NULL)
);
