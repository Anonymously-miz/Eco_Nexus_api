import Router from "express";
import { authMiddleware, requireRole } from "../utils/auth.js";
import { validateCollection } from "../utils/validators.js";
import { createCollection, updateCollectionStatus, findAllCollections, findCollectionById } from "../services/collectionServices.js";

const router = Router();

// posting a request
router.post('/', authMiddleware, requireRole('resident'), async(req, res) => {
    try{
        const result = validateCollection(req.body);
        if (!result.valid) return res.status(400).json({success: false, message: result.message});
        
        const newCollection = await createCollection(req.body, req.user.id);
        res.status(201).json({success: true, message: "collection request created", collection: newCollection})
    } catch (err){
        console.error("create collection: ", err);
        res.status(500).json({success: false, message: err.message})
    }
}) 

// getting All collection request
router.get("/", authMiddleware, async(req, res) =>{
    try{
        const filters = {};

        if (req.query.status) filters.status = req.query.status;
        if (req.query.wasteCategory) filters.wasteCategory = req.query.wasteCategory;
        if (req.user.role == "resident") filters.residentId = req.user.role;
        if (req.user.role == "collector") filters.assignedCollectorId = req.user.role;

        const collections = await findAllCollections(filters);
        res.status(200).json({success: true, count: collections.length, collections})

    } catch (err) {
        console.error("Collection Error", err);
        return res.status(500).json({success: false, message: err.message });
    } 
} )

router.get("/:id", authMiddleware, async(req, res) => {
    try{
        const collection = await findCollectionById(req.params.id);
        if (!collection) {
        return res.status(404).json({ success: false, message: 'Collection not found' });
        }

        // Security: Resident can only see their own, Collector only their assigned
        if (req.user.role === 'resident' && collection.residentId !== req.user.id) {
        return res.status(403).json({ success: false, message: 'You can only view your own requests' });
        }
        if (req.user.role === 'collector' && collection.assignedCollectorId !== req.user.id) {
        return res.status(403).json({ success: false, message: 'You can only view your assigned requests' });
        }

        res.status(200).json({ success: true, collection });
    } catch (err) {
        console.error('GET COLLECTION ERROR:', err);
        res.status(500).json({ success: false, message: err.message });
    }
})

router.patch("/:id/assign", authMiddleware, requireRole("administrator"), async(req, res) => {
    try{
        
    }
})
