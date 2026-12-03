import mongoose from "mongoose";
import BusinessProfile from "../models/businessProfileModel.js";

const API_BASE = process.env.API_BASE || "http://localhost:4000";

function sanitizeTaxPercent(val) {
  const num = Number(val);
  return Number.isFinite(num) && num >= 0 ? num : 0;
}

function normalizeImageField(val) {
  if (val === "" || val === "null" || val === "undefined") return null;
  return val;
}

// file to url

function uploadedFilesToUrls(req) {
  const urls = {};
  if (!req.files) return urls;

  const logoArr = req.files.logoName || req.files.logo || [];
  const stampArr = req.files.stampName || req.files.stamp || [];
  const sigArr = req.files.signatureNameMeta || req.files.signature || [];

  if (logoArr[0]) urls.logoUrl = `${API_BASE}/uploads/${logoArr[0].filename}`;
  if (stampArr[0]) urls.stampUrl = `${API_BASE}/uploads/${stampArr[0].filename}`;
  if (sigArr[0]) urls.signatureUrl = `${API_BASE}/uploads/${sigArr[0].filename}`;

  return urls;
}

// create a business profile
export async function createBusinessProfile(req,res) {
    try {
       const userId = req.userId;

       if(!userId){
        return res.status(401).json({
          success:false,
          message: "Authentication required" 
        })
       }

       const body = req.body || {};
        const fileUrls = uploadedFilesToUrls(req);

            const profile = new BusinessProfile({
      owner: userId,
      businessName: body.businessName || "ABC Solutions",
      email: body.email || "",
      address: body.address || "",
      phone: body.phone || "",
      website: body.website || "",
      taxId: body.taxId || body.gst || "", // Support legacy GST field
      logoUrl: fileUrls.logoUrl || normalizeImageField(body.logoUrl) || null,
      stampUrl: fileUrls.stampUrl || normalizeImageField(body.stampUrl) || null,
      signatureUrl: fileUrls.signatureUrl || normalizeImageField(body.signatureUrl) || null,
      signatureOwnerName: body.signatureOwnerName || "",
      signatureOwnerTitle: body.signatureOwnerTitle || "",
      defaultTaxPercent:
        body.defaultTaxPercent !== undefined ? sanitizeTaxPercent(body.defaultTaxPercent) : 0,
      defaultCurrency: body.defaultCurrency || "USD",
      defaultPaymentTerms: body.defaultPaymentTerms || "Net 30",
      defaultTemplate: body.defaultTemplate || "modern",
    });

    const saved = await profile.save();
    return res.status(201).json({
        success: true,
        data: saved,
        message: "Business Profile Created"
    })

    } 
    
    catch (err) {
      console.error("CreateBusiness Profile error:", err);
        return res.status(500).json({
            success:false,
            message: "Server Error"
        })
    }
}

// to update business profile
export async function updateBusinessProfile(req,res){
   try {
     const userId = req.userId;

     if(!userId){
        return res.status(401).json({
            success: false,
            message: "Authentication required"
        })
     }

     const {id} = req.params;
     if (!mongoose.Types.ObjectId.isValid(id)) {
       return res.status(400).json({
         success: false,
         message: "Invalid business profile ID",
       });
     }
     const body = req.body || {};
     const fileUrls = uploadedFilesToUrls(req);

      const existing = await BusinessProfile.findById(id);
      if(!existing) return res.status(404).json({
        success:false,
        message: "Business profile not found"
      })

      if(existing.owner.toString() !== userId){
         return res.status(403).json({
            success:false,
            message: "Forbidden: Not your profile."
         })
      }
      const update = {};
      if (body.businessName !== undefined) update.businessName = body.businessName;
    if (body.email !== undefined) update.email = body.email;
    if (body.address !== undefined) update.address = body.address;
    if (body.phone !== undefined) update.phone = body.phone;
    if (body.website !== undefined) update.website = body.website;
    if (body.taxId !== undefined) update.taxId = body.taxId;
    else if (body.gst !== undefined) update.taxId = body.gst; // Support legacy GST field

    if (fileUrls.logoUrl) update.logoUrl = fileUrls.logoUrl;
    else if (body.logoUrl !== undefined) update.logoUrl = normalizeImageField(body.logoUrl);

    if (fileUrls.stampUrl) update.stampUrl = fileUrls.stampUrl;
    else if (body.stampUrl !== undefined) update.stampUrl = normalizeImageField(body.stampUrl);

    if (fileUrls.signatureUrl) update.signatureUrl = fileUrls.signatureUrl;
    else if (body.signatureUrl !== undefined) update.signatureUrl = normalizeImageField(body.signatureUrl);

    if (body.signatureOwnerName !== undefined) update.signatureOwnerName = body.signatureOwnerName;
    if (body.signatureOwnerTitle !== undefined) update.signatureOwnerTitle = body.signatureOwnerTitle;
    if (body.defaultTaxPercent !== undefined) update.defaultTaxPercent = sanitizeTaxPercent(body.defaultTaxPercent);
    if (body.defaultCurrency !== undefined) update.defaultCurrency = body.defaultCurrency;
    if (body.defaultPaymentTerms !== undefined) update.defaultPaymentTerms = body.defaultPaymentTerms;
    if (body.defaultTemplate !== undefined) update.defaultTemplate = body.defaultTemplate;

    const updated = await BusinessProfile.findByIdAndUpdate(id,update,{
   new: true,
   runValidators:true
    });

    return res.status(200).json({
        success: true,
        data: updated,
        message: "Profile updated"
    })

   } 
   
   catch (err) {
      console.error("UpdateBusiness Profile error:", err);
        return res.status(500).json({
            success:false,
            message: "Server Error"
        })
    } 
}

// to get mybusiness profile
export async function getMyBusinessProfile(req,res){
    try {
          const userId = req.userId;

     if(!userId){
        return res.status(401).json({
            success: false,
            message: "Authentication required"
        })
     }
        const profile = await BusinessProfile.findOne({owner: userId}).lean();
        if(!profile){
             return res.status(200).json({
            success: true,
            data: null,
            message: "No profile found"
        })
        }
         return res.status(200).json({
            success: true,
            data: profile
        });


    } 
    
     catch (err) {
      console.error("GetMyBusiness Profile error:", err);
        return res.status(500).json({
            success:false,
            message: "Server Error"
        })
    } 
}