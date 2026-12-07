import Router from "express";
import { authMiddleware, requireRole } from "../utils/auth.js";
import { validateCollection } from "../utils/validators.js";
import { createCollection, updateCollectionStatus, findAllCollections, findCollectionById, assignedCollector } from "../services/collectionServices.js";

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

        // Pass search + pagination to service 
        if (req.query.search) filters.search = req.query.search;
        if (req.query.page) filters.page = req.query.page;
        if (req.query.limit) filters.limit = req.query.limit;


        const collections = await findAllCollections(filters);
      res.status(200).json({
        success: true,
        count: collections.data.length,
        total: collections.total,
        currentPage: collections.currentPage,
        totalPages: collections.totalPages,
        collections: collections.data
      }
        )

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
        const { collectorId, scheduledDate } = req.body;
        if (!collectorId) return res.status(400).json({success: false, message: "Collector's ID is required"});

        const updatedCollection = await assignedCollector(req.params.id, collectorId, scheduledDate);
        if (!updatedCollection) return res.status(404).json({success: false, message: "Collection Not Found"});

        res.status(200).json({success: true, message: "Collector assigned", collection: updatedCollection})

    } catch(err) {
    console.error('ASSIGN ERROR:', err);
    res.status(500).json({ success: false, message: err.message });
  }

})

router.patch ('/:id/status', authMiddleware, async (req, res) => {
  try {
    const { status, failureReason, scheduledDate } = req.body;
    if (!status) {
      return res.status(400).json({ success: false, message: 'status is required' });
    }

    const extraData = {};
    if (failureReason) extraData.failureReason = failureReason;
    if (scheduledDate) extraData.scheduledDate = scheduledDate;

    const updatedStatus = await updateCollectionStatus(req.params.id, status, extraData);
    if (!updatedStatus) {
      return res.status(404).json({ success: false, message: 'Collection not found' });
    }
    res.status(200).json({ success: true, message: `Status updated to ${status}`, collection: updatedStatus });
  } catch (err) {
    console.error('UPDATE STATUS ERROR:', err);
    // Status transition error from service - send 400, not 500
    if (err.message.startsWith('Cannot change status')) {
      return res.status(400).json({ success: false, message: err.message });
    }
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
