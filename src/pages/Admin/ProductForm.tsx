import { PageHeader } from '@/components/dashboard/PageHeader';
import { SoftButton } from '@/components/dashboard/SoftButton';
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import type { ProductData, AddonOption, CustomizationOptions, OccasionData } from '@/services/productService';
import productService from '@/services/productService';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Loader2, Trash2, ArrowLeft, Upload, Image as ImageIcon, Plus, X, Wand2, Flower2, Gift, Camera, Hash, MessageSquare, IndianRupee, AlertCircle, ChevronDown, ChevronUp, Heart, Film, Play, Link as LinkIcon, Move, FolderTree, Sparkles, CheckCircle, Calculator, Pencil, Check } from 'lucide-react';
import api from '../../services/api';
import axios from 'axios'; // Keep for axios.isAxiosError
import ProductFeaturesToggle from '@/components/ui/ProductFeaturesToggle';
import { getImageUrl } from '@/config';
import { PRIMARY_CATEGORIES, CATEGORY_SUBCATEGORIES, getAdditionalCategoryOptions, getSubcategoryOptions, normalizeCategoryKey } from '@/utils/categoryTaxonomy';
import categoryService, { Category } from '@/services/categoryService';
import { useSeasonalCampaign } from '@/contexts/SeasonalCampaignContext';
import { cn } from '@/lib/utils';
import { CakeFormSection, PlantFormSection, ChocolateFormSection, HamperFormSection, ComboFormSection } from '@/components/Admin/ProductFormSections';
import { isComboProduct } from '@/utils/comboHelpers';

type FormErrors = {
  [key in keyof ProductData]?: string;
};

const CATEGORIES = PRIMARY_CATEGORIES;

const COMBO_SUBCATEGORIES = [
  { value: "cake-combo", label: "Cake Combo" },
  { value: "flower-combo", label: "Flower Combo" },
  { value: "chocolate-combo", label: "Chocolate Combo" },
  { value: "plant-combo", label: "Plant Combo" },
  { value: "custom-combo", label: "Custom Combo" },
];

const VALENTINE_CATEGORIES = [
  "Rose Day Specials",
  "Propose Day Specials",
  "Chocolate Day Specials",
  "Teddy Day Specials",
  "Promise Day Specials",
  "Hug Day Specials",
  "Valentine's Day Specials",
  "Celebration Day Specials",
  "Premium Rose Bouquets",
  "Luxury Flower Boxes",
  "Romantic Gift Hampers",
  "Chocolates & Flowers",
  "Teddy Combos",
  "Proposal Packages",
  "Couple Gift Combos",
  "Same Day Surprise Gifts",
  "Midnight Delivery Gifts"
];

const VALENTINE_SECTIONS = [
  { value: "bestsellers", label: "Valentine Bestsellers" },
  { value: "roses", label: "Fresh Roses Collection" },
  { value: "bouquets", label: "Romantic Bouquets" },
  { value: "cakes-combos", label: "Cakes & Romantic Treats" },
  { value: "combos", label: "Curated Valentine Combos" },
  { value: "gifts-for-her", label: "Romantic Gifts For Her" },
  { value: "gifts-for-him", label: "Special Gifts For Him" },
  { value: "premium", label: "Luxury & Midnight Specials" },
  { value: "budget", label: "Budget Friendly (Under ₹999)" }
];

const VALENTINE_DATES = [
  { value: "rose-day", label: "7 Feb – Rose Day" },
  { value: "propose-day", label: "8 Feb – Propose Day" },
  { value: "chocolate-day", label: "9 Feb – Chocolate Day" },
  { value: "teddy-day", label: "10 Feb – Teddy Day" },
  { value: "promise-day", label: "11 Feb – Promise Day" },
  { value: "hug-day", label: "12 Feb – Hug Day" },
  { value: "kiss-day", label: "13 Feb – Kiss Day" },
  { value: "valentines-day", label: "14 Feb – Valentine's Day" },
  { value: "celebration-day", label: "15 Feb – Celebration Day" }
];

const VALENTINE_BADGES = [
  "Valentine's Special",
  "Bestseller",
  "Trending",
  "Limited Edition",
  "Premium Choice",
  "Most Loved",
  "Romantic Pick",
  "Staff Favourite"
];

const PRODUCT_DETAILS_OPTIONS = [
  'Freshly sourced',
  'Hand-picked quality',
  'Premium grade',
  'Long-lasting',
  'Fragrant variety',
  'Seasonal specialty',
  'Organic certified',
  'Locally grown',
  'Indoor plant',
  'Outdoor plant',
  'Low maintenance',
  'High maintenance',
  'Pet-friendly',
  'Air purifying',
  'Fast growing',
  'Slow growing',
  'Flowering plant',
  'Non-flowering plant',
  'Succulent variety',
  'Tropical species',
  'Drought resistant',
  'Shade tolerant',
  'Sun loving',
  'Winter hardy'
];

const CARE_INSTRUCTIONS_OPTIONS = [
  'Water daily',
  'Water weekly',
  'Water when soil is dry',
  'Mist regularly',
  'Keep soil moist',
  'Allow soil to dry between watering',
  'Place in bright, indirect light',
  'Place in direct sunlight',
  'Keep in shade',
  'Rotate weekly for even growth',
  'Fertilize monthly',
  'Fertilize bi-weekly during growing season',
  'Prune dead flowers regularly',
  'Trim yellowing leaves',
  'Keep away from drafts',
  'Maintain humidity levels',
  'Room temperature 65-75°F',
  'Cool temperature preferred',
  'Repot annually',
  'Repot when rootbound',
  'Keep away from pets',
  'Non-toxic to pets',
  'Handle with gloves',
  'Store in cool, dry place'
];

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50MB
const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];

interface PriceVariant {
  id?: string;
  _id?: string;
  label: string;
  name?: string;
  size?: string;
  price: number;
  stock: number;
  discountPrice?: number;
  comparePrice?: number;
  detail?: string;
  description?: string;
  badge?: string;
}

const initialFormData: ProductData = {
  title: '',
  description: '',
  price: 0,
  discount: 0,
  discountType: 'percentage',
  discountPrice: undefined,
  category: '',
  categories: [],
  countInStock: 0,
  images: [],
  videos: [],
  personalizationEnabled: false,
  personalizationType: 'name',
  fieldLabel: '',
  placeholder: '',
  minCharacters: 1,
  maxCharacters: 10,
  allowedCharacters: {
    alphabets: true,
    numbers: false,
    spaces: true,
    hyphen: false,
    ampersand: false,
    period: false,
    emoji: false
  },
  personalizationRequired: false,
  textTransform: 'original',
  helperText: '',
  pricePerCharacter: 0,
  baseIncludedCharacters: 0,
  maxExtraPrice: 0,
  details: [],
  careInstructions: [],
  isNewArrival: false,
  isFeatured: false,
  hidden: false,
  sameDay: true,
  isCustomizable: false,
  hasPriceVariants: false,
  priceVariants: [],
  subcategory: '',
  customizationOptions: {
    allowPhotoUpload: false,
    allowNumberInput: false,
    numberInputLabel: "Enter number",
    allowMessageCard: false,
    messageCardPrice: 0,
    addons: {
      flowers: [],
      chocolates: []
    },
    previewImage: "",
    useSameFlowerImage: false,
    flowerGroupImage: "",
    useSameChocolateImage: false,
    chocolateGroupImage: ""
  },
  comboItems: [],
  comboName: '',
  comboDescription: '',
  comboSubcategory: '',
  isValentineProduct: false,
  showInValentineShop: false,
  valentineCategories: [],
  valentineSections: [],
  availableDates: [],
  valentineBadge: '',
  featureInValentineHero: false,
  enableValentinePricing: false,
  dateWiseStock: {},
  dateWisePricing: {},
  valentineSeoTitle: '',
  valentineSeoDescription: '',
  valentineSlug: '',
  seasonalCampaigns: [],
  campaignSettings: {},
  cakeAttributes: undefined,
  plantAttributes: {},
  chocolateAttributes: {},
  hamperAttributes: {},
  comboAttributes: { comboProducts: [] },
};

const ProductForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const { toast } = useToast();
  const isEditMode = Boolean(id);
  const [isValentineSectionOpen, setIsValentineSectionOpen] = useState(true);
  const [isSeasonalSectionOpen, setIsSeasonalSectionOpen] = useState(true);
  const { campaigns } = useSeasonalCampaign();
  
  // Determine if user is admin or vendor based on current path
  const isVendorPath = location.pathname.includes('/vendor/');
  const [userRole, setUserRole] = useState<string>('');
  
  // Helper function to get the correct products list route based on user role and product category
  const getProductsListRoute = () => {
    if (isVendorPath) return '/vendor/products';
    if (location.state && (location.state as any).from) {
      return (location.state as any).from;
    }
    const type = (formData.catalogType || formData.category || '').toLowerCase();
    if (type.includes('cake')) return '/admin/products/cakes';
    if (type.includes('plant')) return '/admin/products/plants';
    if (type.includes('chocolate')) return '/admin/products/chocolates';
    if (type.includes('combo')) return '/admin/products/combos';
    if (type.includes('hamper') || type.includes('basket')) return '/admin/products/hampers';
    if (type.includes('bouquet') || type.includes('flower') || type.includes('rose')) return '/admin/products/bouquets';
    return '/admin/products/all';
  };

  const [formData, setFormData] = useState<ProductData>(initialFormData);
  const [dbCategories, setDbCategories] = useState<Category[]>([]);
  const [dbOccasions, setDbOccasions] = useState<OccasionData[]>([]);

  const getSubcategories = (parentSlug: string) => {
    const parent = dbCategories.find(c => c.slug === parentSlug || c.name.toLowerCase() === (parentSlug || '').toLowerCase());
    const parentIdStr = parent ? (parent._id || parent.id) : null;
    const dynamicSubs = parentIdStr
      ? dbCategories.filter(c => {
          const parentId = c.parentId as string | { _id?: string; id?: string } | null | undefined;
          if (!parentId) return false;
          const childParentId = typeof parentId === 'object' ? (parentId._id || parentId.id) : parentId;
          return childParentId === parentIdStr;
        })
      : [];

    const staticSubs = (CATEGORY_SUBCATEGORIES as Record<string, Array<{ value: string; label: string }>>)[parentSlug] || [];
    const combined = [...dynamicSubs];

    staticSubs.forEach(s => {
      if (!combined.some(c => c.slug === s.value)) {
        combined.push({
          _id: s.value,
          id: s.value,
          name: s.label,
          slug: s.value,
          status: 'active',
          parentId: parentIdStr
        } as any);
      }
    });

    return combined;
  };

  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number[]>([]);
  const [newFlowerAddon, setNewFlowerAddon] = useState({ name: "", price: 0, image: "" });
  const [newChocolateAddon, setNewChocolateAddon] = useState({ name: "", price: 0, image: "" });

  const [isUploadingPreview, setIsUploadingPreview] = useState(false);
  const [isUploadingFlowerGroup, setIsUploadingFlowerGroup] = useState(false);
  const [isUploadingChocolateGroup, setIsUploadingChocolateGroup] = useState(false);

  // Combo Catalog Products State
  const [comboCatalogProducts, setComboCatalogProducts] = useState<ProductData[]>([]);
  const [comboSearchQuery, setComboSearchQuery] = useState("");

  useEffect(() => {
    const fetchComboCatalog = async () => {
      try {
        const res = await productService.getAdminProducts();
        setComboCatalogProducts(res.products || []);
      } catch (err) {
        console.error("Error loading products for combo selector:", err);
      }
    };
    fetchComboCatalog();
  }, []);

  // State for video fields
  const [videoUrlInput, setVideoUrlInput] = useState('');
  const [videoTitleInput, setVideoTitleInput] = useState('');
  const [videoDurationInput, setVideoDurationInput] = useState(0);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [videoUploadProgress, setVideoUploadProgress] = useState(0);

  // Video URL helper parsing
  const getYoutubeId = (url: string): string | null => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const getVimeoId = (url: string): string | null => {
    const regExp = /^.*(vimeo\.com\/)((channels\/[A-z]+\/)|(groups\/[A-z]+\/videos\/)|(video\/))?([0-9]+)\/?.*?/;
    const match = url.match(regExp);
    return match ? match[6] : null;
  };

  const parseVideoUrl = (url: string) => {
    const ytId = getYoutubeId(url);
    if (ytId) {
      return {
        url: `https://www.youtube.com/embed/${ytId}`,
        source: 'youtube' as const,
        thumbnailUrl: `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`,
      };
    }
    const vimId = getVimeoId(url);
    if (vimId) {
      return {
        url: `https://player.vimeo.com/video/${vimId}`,
        source: 'vimeo' as const,
        thumbnailUrl: '',
      };
    }
    const isMp4 = url.toLowerCase().endsWith('.mp4') || url.toLowerCase().includes('.mp4') || url.toLowerCase().includes('.webm');
    return {
      url: url,
      source: isMp4 ? ('cloudinary' as const) : ('custom' as const),
      thumbnailUrl: '',
    };
  };

  // Video Thumbnail Generator helper
  const getVideoThumbnailUrl = (videoUrl: string): string => {
    if (!videoUrl) return '';
    if (videoUrl.includes('youtube.com') || videoUrl.includes('youtu.be')) {
      const ytId = videoUrl.split('/embed/')[1] || videoUrl.split('v=')[1];
      if (ytId) return `https://img.youtube.com/vi/${ytId.split('?')[0]}/hqdefault.jpg`;
    }
    if (videoUrl.includes('cloudinary.com')) {
      const lastSlashIdx = videoUrl.lastIndexOf('.');
      if (lastSlashIdx !== -1) {
        const base = videoUrl.substring(0, lastSlashIdx);
        return base.replace('/video/upload/', '/video/upload/w_400,h_300,c_fill,so_1/') + '.jpg';
      }
    }
    return '';
  };

  // Handlers for videos
  const addVideoFromUrl = () => {
    if (!videoUrlInput.trim()) {
      toast({
        title: "Error",
        description: "Please enter a valid video URL",
        variant: "destructive",
      });
      return;
    }

    const { url, source, thumbnailUrl } = parseVideoUrl(videoUrlInput);
    const newVideo = {
      url,
      source,
      title: videoTitleInput || 'Product Video',
      description: '',
      duration: videoDurationInput || 30,
      thumbnailUrl: thumbnailUrl || getVideoThumbnailUrl(url) || '',
      isFeatured: (formData.videos || []).length === 0,
      order: (formData.videos || []).length,
    };

    setFormData(prev => ({
      ...prev,
      videos: [...(prev.videos || []), newVideo]
    }));

    setVideoUrlInput('');
    setVideoTitleInput('');
    setVideoDurationInput(0);

    toast({
      title: "Success",
      description: "Video added from URL",
    });
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_VIDEO_SIZE) {
      toast({
        title: "File Too Large",
        description: "Maximum video size is 50MB",
        variant: "destructive",
      });
      return;
    }

    const allowedMimeTypes = ['video/mp4', 'video/webm', 'video/quicktime'];
    const isMov = file.name.endsWith('.mov');
    const isWebm = file.name.endsWith('.webm');
    const isMp4 = file.name.endsWith('.mp4');

    if (!allowedMimeTypes.includes(file.type) && !isMov && !isWebm && !isMp4) {
      toast({
        title: "Invalid File Type",
        description: "Only MP4, WebM, and MOV videos are allowed",
        variant: "destructive",
      });
      return;
    }

    const uploadFormData = new FormData();
    uploadFormData.append('image', file); // Multer uses 'image' key name

    try {
      setIsUploadingVideo(true);
      setVideoUploadProgress(10);
      
      const response = await api.post('/uploads', uploadFormData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        params: {
          type: 'video'
        },
        timeout: 300000, // 5 minutes timeout for slow uploads
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percentCompleted = Math.round((progressEvent.loaded * 90) / progressEvent.total) + 10;
            setVideoUploadProgress(percentCompleted);
          }
        }
      });

      const videoUrl = response.data.videoUrl || response.data.imageUrl;
      const publicId = response.data.publicId;

      if (!videoUrl) {
        throw new Error("No video URL returned from server");
      }

      const generatedThumb = getVideoThumbnailUrl(videoUrl);

      const newVideo = {
        url: videoUrl,
        source: 'upload' as const,
        publicId: publicId || '',
        title: file.name.substring(0, file.name.lastIndexOf('.')) || 'Product Video',
        description: '',
        duration: 30, // Default duration placeholder
        thumbnailUrl: generatedThumb,
        isFeatured: (formData.videos || []).length === 0,
        order: (formData.videos || []).length,
      };

      setFormData(prev => ({
        ...prev,
        videos: [...(prev.videos || []), newVideo]
      }));

      toast({
        title: "Upload Successful",
        description: `Video uploaded: ${file.name}`,
      });
    } catch (error: any) {
      console.error('Error uploading video:', error);
      toast({
        title: "Upload Failed",
        description: error.response?.data?.message || "Failed to upload video",
        variant: "destructive",
      });
    } finally {
      setIsUploadingVideo(false);
      setVideoUploadProgress(0);
      e.target.value = '';
    }
  };

  const setFeaturedVideo = (index: number) => {
    setFormData(prev => {
      const updated = (prev.videos || []).map((v, idx) => ({
        ...v,
        isFeatured: idx === index
      }));
      return { ...prev, videos: updated };
    });
    toast({
      title: "Featured Video Updated",
      description: "Successfully set as featured product video.",
    });
  };

  const removeVideo = async (index: number) => {
    const videoToDelete = formData.videos?.[index];
    
    // If it has a publicId, delete it from Cloudinary
    if (videoToDelete?.publicId && videoToDelete?.source === 'upload') {
      try {
        console.log('Deleting video from Cloudinary:', videoToDelete.publicId);
        await api.delete(`/uploads/${videoToDelete.publicId}`, {
          params: {
            resourceType: 'video'
          }
        });
      } catch (err) {
        console.error('Cloudinary video delete failed:', err);
      }
    }

    setFormData(prev => {
      const remaining = (prev.videos || []).filter((_, idx) => idx !== index);
      const reordered = remaining.map((v, i) => ({ ...v, order: i }));
      if (reordered.length > 0 && !reordered.some(v => v.isFeatured)) {
        reordered[0].isFeatured = true;
      }
      return { ...prev, videos: reordered };
    });

    toast({
      title: "Video Removed",
      description: "Product video removed successfully.",
    });
  };

  // Drag and drop sorting handlers
  const handleDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData('text/plain', index.toString());
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    const sourceIndex = parseInt(e.dataTransfer.getData('text/plain'), 10);
    if (isNaN(sourceIndex) || sourceIndex === targetIndex) return;

    setFormData(prev => {
      const updatedVideos = [...(prev.videos || [])];
      const [movedVideo] = updatedVideos.splice(sourceIndex, 1);
      updatedVideos.splice(targetIndex, 0, movedVideo);
      
      return {
        ...prev,
        videos: updatedVideos.map((v, i) => ({ ...v, order: i }))
      };
    });
  };
  const [isUploadingNewFlower, setIsUploadingNewFlower] = useState(false);
  const [isUploadingNewChocolate, setIsUploadingNewChocolate] = useState(false);
  
  // Combo form state
  const [newComboItem, setNewComboItem] = useState({
    name: "",
    description: "",
    image: "",
    price: 0,
    quantity: 1,
    notes: "",
    customizationOptions: {
      allowMessage: false,
      messageLabel: "Message",
      allowColorChoice: false,
      colorOptions: [],
      allowSizeChoice: false,
      sizeOptions: [],
      allowQuantity: false,
      maxQuantity: 1,
      allowPhotoUpload: false,
      allowCustomText: false,
      customTextLabel: "Custom Text",
      allowAddons: false,
      addonOptions: [],
      allowVariants: false,
      variantLabel: "Size",
      variants: []
    }
  });
  const [newColorOption, setNewColorOption] = useState("");
  const [newSizeOption, setNewSizeOption] = useState("");
  const [newAddonOption, setNewAddonOption] = useState("");
  const [newVariant, setNewVariant] = useState({ name: "", price: 0, description: "" });
  const [comboTotalPrice, setComboTotalPrice] = useState(0);
  const [newPriceVariant, setNewPriceVariant] = useState<PriceVariant>({
    label: '',
    detail: '',
    price: 0,
    discountPrice: undefined,
    stock: 0
  });
  const [editingVariantIndex, setEditingVariantIndex] = useState<number | null>(null);
  const [editingVariantData, setEditingVariantData] = useState<PriceVariant>({
    label: '',
    detail: '',
    price: 0,
    discountPrice: undefined,
    stock: 0
  });
  const [forceShowCakeSection, setForceShowCakeSection] = useState(false);

  const isComboProductType = isComboProduct(formData);

  const isBouquetProduct = !isComboProductType && Boolean(
    formData.catalogType === 'bouquet' ||
    formData.catalogType === 'flower' ||
    formData.category === 'bouquets' ||
    formData.category === 'bouquet' ||
    formData.category === 'flowers' ||
    formData.category === 'flower' ||
    (typeof formData.category === 'string' && (formData.category.toLowerCase().includes('bouquet') || formData.category.toLowerCase().includes('flower')))
  );

  const isCakeProductType = !isComboProductType && !isBouquetProduct && Boolean(
    formData.catalogType === 'cake' ||
    formData.category === 'cakes' ||
    formData.category === 'cake' ||
    formData.subcategory?.toLowerCase().includes('cake') ||
    formData.categories?.some(c => String(c).toLowerCase().includes('cake')) ||
    (formData.title?.toLowerCase().includes('cake') && !formData.title?.toLowerCase().includes('bouquet'))
  );

  const fetchProductData = async () => {
    try {
      const token = getAuthToken();
      
      // Fetch dynamic categories first
      const cats = await categoryService.getCategories({ status: 'active' });
      setDbCategories(cats);

      // Fetch dynamic occasions (admin endpoint includes live product counts & all statuses)
      let loadedOccasions: OccasionData[] = [];
      try {
        loadedOccasions = await productService.getAdminOccasions().catch(() => productService.getOccasions());
        setDbOccasions(loadedOccasions);
      } catch (occErr) {
        console.error('Error fetching occasions in fetchProductData:', occErr);
      }

      const data = await productService.getProductById(id);

      // Resolve exact Occasion IDs from both data.occasionIds and fallback data.occasions slugs/names
      const resolvedOccIds = new Set<string>(
        Array.isArray(data.occasionIds) ? data.occasionIds.map((v) => String(v)).filter(Boolean) : []
      );
      if (Array.isArray((data as any).occasions) && loadedOccasions.length > 0) {
        for (const rawOcc of (data as any).occasions) {
          const token = String(
            typeof rawOcc === 'string'
              ? rawOcc
              : rawOcc?.occasionId || rawOcc?.id || rawOcc?._id || rawOcc?.slug || rawOcc?.name || ''
          ).toLowerCase().trim();
          if (!token) continue;
          const matchedOcc = loadedOccasions.find(
            (o) =>
              String(o._id || o.id || '').toLowerCase() === token ||
              String(o.slug || '').toLowerCase() === token ||
              String(o.name || '').toLowerCase() === token
          );
          if (matchedOcc) {
            const matchedId = String(matchedOcc._id || matchedOcc.id || '');
            if (matchedId) resolvedOccIds.add(matchedId);
          }
        }
      }
      data.occasionIds = Array.from(resolvedOccIds);
      
      // Fallback for categories array if empty
      const rawCategories = (Array.isArray(data.categories) && data.categories.length > 0)
        ? data.categories
        : (Array.isArray((data as any).details?.categories) && (data as any).details.categories.length > 0
          ? (data as any).details.categories
          : []);

      // Normalize all categories to slugs
      data.categories = rawCategories.map((item: string) => {
        const matched = cats.find(c => c.slug === item || c.name.toLowerCase() === (item || '').toLowerCase());
        return matched ? matched.slug : item;
      });

      // Normalize primary category
      if (!data.category && (data as any).details?.category) {
        data.category = (data as any).details.category;
      }
      if (data.category) {
        const matchedCat = cats.find(c => c.slug === data.category || c.name.toLowerCase() === data.category.toLowerCase());
        if (matchedCat) {
          data.category = matchedCat.slug;
        }
      }

      // Normalize subcategory
      if (!data.subcategory && (data as any).details?.subcategory) {
        data.subcategory = (data as any).details.subcategory;
      }
      if (data.subcategory) {
        const matchedSub = cats.find(c => c.slug === data.subcategory || c.name.toLowerCase() === data.subcategory.toLowerCase());
        if (matchedSub) {
          data.subcategory = matchedSub.slug;
        }
      }

      if (!data.subcategory) {
        const availableSubs = getSubcategories(data.category);
        const existingMatch = (data.categories || []).find((item) =>
          availableSubs.some((subcategory) => subcategory.slug === item)
        );
        data.subcategory = existingMatch || '';
      }

      // Fallback for images
      if ((!data.images || data.images.length === 0) && Array.isArray((data as any).details?.images) && (data as any).details.images.length > 0) {
        data.images = (data as any).details.images;
      }
      
      // Ensure customization options are properly set
      if (!data.customizationOptions) {
        data.customizationOptions = {
          allowPhotoUpload: false,
          allowNumberInput: false,
          numberInputLabel: "Enter number",
          allowMessageCard: false,
          messageCardPrice: 0,
          addons: {
            flowers: [],
            chocolates: []
          },
          previewImage: "",
          useSameFlowerImage: false,
          flowerGroupImage: "",
          useSameChocolateImage: false,
          chocolateGroupImage: ""
        };
      }
      
      // Ensure addons arrays exist
      if (!data.customizationOptions.addons) {
        data.customizationOptions.addons = {
          flowers: [],
          chocolates: []
        };
      }
      
      if (!Array.isArray(data.customizationOptions.addons.flowers)) {
        data.customizationOptions.addons.flowers = [];
      }
      
      if (!Array.isArray(data.customizationOptions.addons.chocolates)) {
        data.customizationOptions.addons.chocolates = [];
      }
      
      // Defensive patch for price variants: extract from data.priceVariants, details, or availableSizes
      const rawPriceVariants = (Array.isArray(data.priceVariants) && data.priceVariants.length > 0)
        ? data.priceVariants
        : ((Array.isArray((data as any).details?.priceVariants) && (data as any).details.priceVariants.length > 0)
          ? (data as any).details.priceVariants
          : []);

      const fetchedCat = String(data.category || '').toLowerCase();
      const fetchedCatalogType = String(data.catalogType || (data as any).details?.catalogType || '').toLowerCase();
      const isComboData = isComboProduct(data);
      const isBouquetData = !isComboData && (fetchedCatalogType === 'bouquet' || fetchedCat === 'bouquets' || fetchedCat === 'bouquet' || fetchedCat === 'flowers' || fetchedCat === 'flower' || fetchedCat.includes('bouquet'));
      const isCakeData = !isComboData && !isBouquetData && (
        fetchedCatalogType === 'cake' ||
        fetchedCat === 'cakes' ||
        fetchedCat === 'cake' ||
        fetchedCat.includes('cake')
      );

      const hasVariantData = Boolean(
        data.hasPriceVariants ||
        rawPriceVariants.length > 0 ||
        (!isBouquetData && (
          (Array.isArray(data.cakeAttributes?.availableSizes) && data.cakeAttributes.availableSizes.length > 0) ||
          (Array.isArray((data as any).details?.cakeAttributes?.availableSizes) && (data as any).details.cakeAttributes.availableSizes.length > 0)
        ))
      );

      // If price variants are empty but cake has available sizes, pre-synthesize them (only for actual cakes)
      let effectivePriceVariants = rawPriceVariants;
      if (effectivePriceVariants.length === 0 && isCakeData) {
        const sizes = data.cakeAttributes?.availableSizes || (data as any).details?.cakeAttributes?.availableSizes;
        if (Array.isArray(sizes) && sizes.length > 0) {
          const defaultPrice = Number(data.price) || 0;
          const defaultStock = Number(data.countInStock !== undefined ? data.countInStock : 20);
          effectivePriceVariants = sizes.map(size => {
            let suggestedPrice = defaultPrice;
            const clean = String(size).toLowerCase();
            if (clean.includes('0.5') || clean.includes('½') || clean.includes('1/2')) {
              suggestedPrice = defaultPrice > 0 ? Math.round(defaultPrice * 0.7) : defaultPrice;
            } else if (clean.includes('1.5')) {
              suggestedPrice = defaultPrice > 0 ? Math.round(defaultPrice * 1.45) : defaultPrice;
            } else if (clean.includes('2')) {
              suggestedPrice = defaultPrice > 0 ? Math.round(defaultPrice * 1.85) : defaultPrice;
            }
            return {
              label: size,
              price: suggestedPrice,
              stock: defaultStock
            };
          });
        }
      }

      console.log('Fetched product data:', {
        title: data.title,
        isCustomizable: data.isCustomizable,
        hasPriceVariants: hasVariantData,
        priceVariants: effectivePriceVariants,
        priceVariantsCount: effectivePriceVariants.length,
        customizationOptions: data.customizationOptions
      });
      
      // Ensure all required fields are properly set
      const processedData = {
        ...data,
        hasPriceVariants: hasVariantData,
        priceVariants: effectivePriceVariants,
        categories: Array.isArray(data.categories) ? data.categories : [],
        subcategory: data.subcategory || '',
        details: Array.isArray(data.details) ? data.details : [],
        careInstructions: Array.isArray(data.careInstructions) ? data.careInstructions : [],
        images: Array.isArray(data.images) ? data.images : [],
        videos: Array.isArray(data.videos) ? data.videos : [],
        personalizationEnabled: Boolean(data.personalizationEnabled),
        personalizationType: data.personalizationType || 'name',
        fieldLabel: data.fieldLabel || '',
        placeholder: data.placeholder || '',
        minCharacters: data.minCharacters !== undefined ? Number(data.minCharacters) : 1,
        maxCharacters: data.maxCharacters !== undefined ? Number(data.maxCharacters) : 10,
        allowedCharacters: data.allowedCharacters || {
          alphabets: true,
          numbers: false,
          spaces: true,
          hyphen: false,
          ampersand: false,
          period: false,
          emoji: false
        },
        personalizationRequired: Boolean(data.personalizationRequired),
        textTransform: data.textTransform || 'original',
        helperText: data.helperText || '',
        pricePerCharacter: data.pricePerCharacter !== undefined ? Number(data.pricePerCharacter) : 0,
        baseIncludedCharacters: data.baseIncludedCharacters !== undefined ? Number(data.baseIncludedCharacters) : 0,
        maxExtraPrice: data.maxExtraPrice !== undefined ? Number(data.maxExtraPrice) : 0,
        comboItems: Array.isArray(data.comboItems) ? data.comboItems : [],
        sameDay: data.sameDay !== undefined ? Boolean(data.sameDay) : true,
        customizationOptions: data.customizationOptions || {
          allowPhotoUpload: false,
          allowNumberInput: false,
          numberInputLabel: "Enter number",
          allowMessageCard: false,
          messageCardPrice: 0,
          addons: {
            flowers: [],
            chocolates: []
          },
          previewImage: "",
          useSameFlowerImage: false,
          flowerGroupImage: "",
          useSameChocolateImage: false,
          chocolateGroupImage: ""
        },
        isValentineProduct: Boolean(data.isValentineProduct),
        showInValentineShop: Boolean(data.showInValentineShop),
        valentineCategories: Array.isArray(data.valentineCategories) ? data.valentineCategories : [],
        valentineSections: Array.isArray(data.valentineSections) ? data.valentineSections : [],
        availableDates: Array.isArray(data.availableDates) ? data.availableDates : [],
        valentineBadge: data.valentineBadge || '',
        featureInValentineHero: Boolean(data.featureInValentineHero),
        enableValentinePricing: Boolean(data.enableValentinePricing),
        dateWiseStock: data.dateWiseStock || {},
        dateWisePricing: data.dateWisePricing || {},
        valentineSeoTitle: data.valentineSeoTitle || '',
        valentineSeoDescription: data.valentineSeoDescription || '',
        valentineSlug: data.valentineSlug || '',
        seasonalCampaigns: Array.isArray(data.seasonalCampaigns) ? data.seasonalCampaigns : [],
        campaignSettings: data.campaignSettings || {},
        occasionIds: Array.isArray(data.occasionIds) ? data.occasionIds : [],
        catalogType: isComboData ? 'combo' : (isBouquetData ? 'bouquet' : (isCakeData ? 'cake' : (data.catalogType || (data as any).details?.catalogType || 'bouquet'))),
        cakeAttributes: (isCakeData || isComboData) ? (data.cakeAttributes || (data as any).details?.cakeAttributes || (isCakeData ? {
          flavor: '',
          weight: '',
          shape: 'round',
          eggless: false,
          prepTime: '',
          availableSizes: [],
          occasion: '',
        } : undefined)) : undefined,
        plantAttributes: data.plantAttributes || (data as any).details?.plantAttributes || {},
        chocolateAttributes: data.chocolateAttributes || (data as any).details?.chocolateAttributes || {},
        hamperAttributes: data.hamperAttributes || (data as any).details?.hamperAttributes || {},
        comboAttributes: (data.comboAttributes && Array.isArray(data.comboAttributes.comboProducts))
          ? data.comboAttributes
          : ((data as any).details?.comboAttributes && Array.isArray((data as any).details.comboAttributes.comboProducts))
            ? (data as any).details.comboAttributes
            : {
                comboProducts: [
                  ...((data.hamperAttributes?.hamperItems || (data as any).details?.hamperAttributes?.hamperItems || [])),
                  ...((data.comboItems || []))
                ].map((item: any) => ({
                  productId: item.productId || item.id || item._id,
                  name: item.name || item.title || 'Item',
                  type: item.type || item.category || 'item',
                  catalogType: item.catalogType || item.type,
                  price: Number(item.price) || 0,
                  image: item.image || '',
                  quantity: Number(item.quantity) || 1,
                  priceVariants: item.priceVariants,
                  cakeAttributes: item.cakeAttributes,
                }))
              },
      };

      const rawDiscountType = data.discountType || (data.details && (data.details as any).discountType) || 'percentage';
      const rawDiscountPrice = data.discountPrice !== undefined ? data.discountPrice : (data.details && (data.details as any).discountPrice !== undefined ? (data.details as any).discountPrice : undefined);
      const rawDiscount = data.discount !== undefined ? Number(data.discount) : (data.details && (data.details as any).discount !== undefined ? Number((data.details as any).discount) : 0);
      const activeDiscountType: 'percentage' | 'direct' = (rawDiscountType === 'direct' || rawDiscountType === 'fixed') ? 'direct' : 'percentage';
      let parsedDiscountPrice = rawDiscountPrice !== undefined && rawDiscountPrice !== null ? Number(rawDiscountPrice) : undefined;

      if (activeDiscountType === 'direct' && (parsedDiscountPrice === undefined || parsedDiscountPrice <= 0) && rawDiscount > 0 && data.price > 0) {
        parsedDiscountPrice = Number((data.price * (1 - rawDiscount / 100)).toFixed(2));
      }

      processedData.discount = rawDiscount;
      processedData.discountType = activeDiscountType;
      processedData.discountPrice = parsedDiscountPrice;

      setFormData(processedData);
      console.log("ProductForm - fetchProductData processedData:", processedData);
      setUploadProgress(new Array(processedData.images.length).fill(100));
      setIsDataLoaded(true);
      
      console.log('Form data set:', {
        hasPriceVariants: processedData.hasPriceVariants,
        priceVariants: processedData.priceVariants,
        priceVariantsCount: processedData.priceVariants?.length || 0
      });
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        console.warn(`Product ${id} not found (404). Redirecting to catalog...`);
        toast({
          title: "Product Not Found",
          description: "The product you're trying to edit doesn't exist or has been deleted.",
          variant: "destructive",
          duration: 3000,
        });
        navigate(getProductsListRoute(), { replace: true });
        return;
      }
      console.error('Error fetching product:', error);
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 401) {
          toast({
            title: "Authentication Error",
            description: "You are not authorized. Please log in again.",
            variant: "destructive",
          });
          localStorage.removeItem('userData');
          sessionStorage.removeItem('userData');
          setTimeout(() => {
            navigate('/login');
          }, 1500);
        } else {
          toast({
            title: "Error",
            description: error.response?.data?.message || "Failed to fetch product data. Please try again.",
            variant: "destructive",
            duration: 5000,
          });
        }
      }
    }
  };

  const getAuthToken = () => {
    // Try userData first (from our recent changes)
    const userData = localStorage.getItem('userData') || sessionStorage.getItem('userData');
    if (userData) {
      try {
        const parsed = JSON.parse(userData);
        if (parsed.token) return parsed.token;
      } catch (err) {
        console.error('Error parsing userData:', err);
      }
    }
    
    // Fall back to user (from the existing auth system)
    const user = localStorage.getItem('user');
    if (user) {
      try {
        const parsed = JSON.parse(user);
        if (parsed.token) return parsed.token;
      } catch (err) {
        console.error('Error parsing user data:', err);
      }
    }
    
    // Finally, try direct token storage
    const token = localStorage.getItem('token');
    if (token) return token;
    
    return null;
  };

  useEffect(() => {
    const checkAuth = setTimeout(() => {
      const userData = localStorage.getItem('userData') || sessionStorage.getItem('userData');
      const user = localStorage.getItem('user');
      const token = localStorage.getItem('token');
      const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
      
      if (!userData && !user && !token && !isAuthenticated) {
        sessionStorage.setItem('returnPath', window.location.pathname);
        toast({
          title: "Authentication Required",
          description: "Please log in to access this page",
          variant: "destructive",
        });
        navigate('/login');
        return;
      }

      let currentUserRole = '';
      let hasAccess = false;
      
      try {
        if (userData) {
          const parsed = JSON.parse(userData);
          currentUserRole = parsed.role;
          hasAccess = parsed.role === 'admin' || parsed.role === 'vendor';
        } else if (user) {
          const parsed = JSON.parse(user);
          currentUserRole = parsed.role;
          hasAccess = parsed.role === 'admin' || parsed.role === 'vendor';
        }
        
        const storedRole = localStorage.getItem('role');
        if (storedRole === 'admin' || storedRole === 'vendor') {
          currentUserRole = storedRole;
          hasAccess = true;
        }
        
        setUserRole(currentUserRole);
        
        if (!hasAccess) {
          toast({
            title: "Access Denied",
            description: "You don't have permission to access this page",
            variant: "destructive",
          });
          navigate('/');
          return;
        }
        
        if (isEditMode) {
          fetchProductData();
        } else {
          // Check query parameters for initial product category / type
          const searchParams = new URLSearchParams(location.search);
          const rawType = searchParams.get('type') || searchParams.get('category') || searchParams.get('catalogType');

          if (rawType) {
            const normalized = rawType.toLowerCase();
            let initialCat = '';
            let initialCatalogType = '';

            if (normalized === 'combo' || normalized === 'combos') {
              initialCat = 'combos';
              initialCatalogType = 'combo';
            } else if (normalized === 'bouquet' || normalized === 'flowers') {
              initialCat = 'flowers';
              initialCatalogType = 'bouquet';
            } else if (normalized === 'cake' || normalized === 'cakes') {
              initialCat = 'cakes';
              initialCatalogType = 'cake';
            } else if (normalized === 'plant' || normalized === 'plants') {
              initialCat = 'plants';
              initialCatalogType = 'plant';
            } else if (normalized === 'chocolate' || normalized === 'chocolates') {
              initialCat = 'chocolate';
              initialCatalogType = 'chocolate';
            } else if (normalized === 'hamper' || normalized === 'hampers' || normalized === 'baskets') {
              initialCat = 'baskets';
              initialCatalogType = 'hamper';
            } else {
              initialCat = rawType;
            }

            setFormData(prev => ({
              ...prev,
              category: initialCat || prev.category,
              catalogType: (initialCatalogType || prev.catalogType) as any
            }));
          }

          // Fetch dynamic categories and occasions for new product creation too
          Promise.all([
            categoryService.getCategories({ status: 'active' }),
            productService.getAdminOccasions().catch(() => productService.getOccasions())
          ])
            .then(([cats, occs]) => {
              setDbCategories(cats);
              setDbOccasions(occs);
            })
            .catch(err => console.error('Error fetching categories or occasions:', err))
            .finally(() => setIsDataLoaded(true));
        }
      } catch (err) {
        console.error('Error checking auth role:', err);
      }
    }, 500);
    
    return () => clearTimeout(checkAuth);
  }, []);

  // Monitor formData changes for debugging
  useEffect(() => {
    if (isEditMode) {
      console.log('FormData changed:', {
        hasPriceVariants: formData.hasPriceVariants,
        priceVariants: formData.priceVariants,
        priceVariantsCount: formData.priceVariants?.length || 0
      });
    }
  }, [formData.hasPriceVariants, formData.priceVariants, isEditMode]);

  const validateForm = () => {
    const newErrors: FormErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }

    if (formData.price <= 0) {
      newErrors.price = 'Price must be greater than 0';
    }

    if (formData.countInStock < 0) {
      newErrors.countInStock = 'Stock cannot be negative';
    }

    if (!formData.category) {
      newErrors.category = 'Primary category is required';
    }

    if (formData.category && getSubcategories(formData.category).length > 0 && !formData.subcategory) {
      newErrors.subcategory = 'Subcategory is required';
    }

    if (formData.images.length === 0 || !formData.images[0]) {
      newErrors.images = 'At least one image is required';
    }

    if (formData.hasPriceVariants && formData.priceVariants.length === 0) {
      newErrors.priceVariants = "At least one price variant is required when variants are enabled";
    }

    // Validate individual price variants
    if (formData.hasPriceVariants && formData.priceVariants.length > 0) {
      for (let i = 0; i < formData.priceVariants.length; i++) {
        const variant = formData.priceVariants[i];
        if (!variant.label.trim()) {
          newErrors.priceVariants = `Variant ${i + 1} must have a label`;
          break;
        }
        if (variant.price <= 0) {
          newErrors.priceVariants = `Variant ${i + 1} must have a price greater than 0`;
          break;
        }
        if (variant.stock < 0) {
          newErrors.priceVariants = `Variant ${i + 1} cannot have negative stock`;
          break;
        }
      }
    }

    // Validate Valentine's settings if enabled
    if (formData.isValentineProduct) {
      if (!formData.valentineCategories || formData.valentineCategories.length === 0) {
        newErrors.valentineCategories = "At least one Valentine's category is required";
      }
      if (!formData.availableDates || formData.availableDates.length === 0) {
        newErrors.availableDates = "At least one Valentine's date is required";
      }
      if (formData.showInValentineShop === undefined) {
        newErrors.showInValentineShop = "Valentine's visibility setting is required";
      }
    }

    return newErrors;
  };

  const uploadImage = async (file: File, index: number) => {
    if (file.size > MAX_FILE_SIZE) {
      toast({
        title: "File Too Large",
        description: `Image must be less than ${MAX_FILE_SIZE / 1024 / 1024}MB`,
        variant: "destructive",
      });
      return null;
    }

    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      toast({
        title: "Invalid File Type",
        description: "Only JPEG, PNG, and WebP images are allowed",
        variant: "destructive",
      });
      return null;
    }

    const uploadFormData = new FormData();
    uploadFormData.append('image', file);

    try {
      // Debug authentication state
      const token = getAuthToken();
      const userData = localStorage.getItem('userData') || sessionStorage.getItem('userData');
      const user = localStorage.getItem('user');
      
      console.log('=== UPLOAD DEBUG INFO ===');
      console.log('File name:', file.name);
      console.log('File size:', file.size);
      console.log('File type:', file.type);
      console.log('Token exists:', !!token);
      console.log('Token preview:', token ? token.substring(0, 20) + '...' : 'None');
      console.log('UserData exists:', !!userData);
      console.log('User exists:', !!user);
      
      if (userData) {
        try {
          const parsed = JSON.parse(userData);
          console.log('UserData role:', parsed.role);
          console.log('UserData has token:', !!parsed.token);
        } catch (e) {
          console.log('Error parsing userData:', e);
        }
      }
      
      if (user) {
        try {
          const parsed = JSON.parse(user);
          console.log('User role:', parsed.role);
          console.log('User has token:', !!parsed.token);
        } catch (e) {
          console.log('Error parsing user:', e);
        }
      }
      
      console.log('========================');
      
      const response = await api.post('/uploads', uploadFormData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        params: {
          type: 'product'  // Specify product type for 50MB limit
        },
        timeout: 300000, // 5 minutes timeout for slow uploads
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress(prev => {
              const newProgress = [...prev];
              newProgress[index] = percentCompleted;
              return newProgress;
            });
          }
        }
      });

      console.log('✅ Upload successful:', response.data);
      
      const imageUrl = response.data.imageUrl;
      
      // Validate the returned URL
      if (!imageUrl) {
        throw new Error('No image URL returned from server');
      }
      
      console.log('📸 Image URL received:', imageUrl);
      
      // Show success toast
      toast({
        title: "Upload Successful",
        description: `Image uploaded successfully: ${file.name}`,
        variant: "default",
      });

      return imageUrl;
    } catch (error: any) {
      console.error('❌ Upload error:', error);
      setUploadProgress(prev => {
        const newProgress = [...prev];
        newProgress[index] = 0;
        return newProgress;
      });
      
      let errorMessage = "Failed to upload image. Please try again.";
      
      if (error.response?.status === 401) {
        errorMessage = "Authentication failed. Please log in again.";
        console.error('🔐 Authentication error - redirecting to login');
        setTimeout(() => navigate('/login'), 2000);
      } else if (error.response?.status === 403) {
        errorMessage = "You don't have permission to upload images.";
        console.error('🚫 Permission denied for upload');
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
        console.error('📝 Server error message:', error.response.data.message);
      } else if (error.message) {
        errorMessage = error.message;
        console.error('💥 Error message:', error.message);
      }
      
      toast({
        title: "Upload Failed",
        description: errorMessage,
        variant: "destructive",
      });
      return null;
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0];
    if (!file) return;

    console.log('🎯 Starting file upload for index:', index);
    console.log('📁 File selected:', file.name);

    setIsUploading(true);
    const imageUrl = await uploadImage(file, index);
    
    if (imageUrl) {
      console.log('🔄 Updating form data with new image URL:', imageUrl);
      
      setFormData(prev => {
        const newImages = [...prev.images];
        newImages[index] = imageUrl;
        
        console.log('📋 Updated images array:', newImages);
        
        return { ...prev, images: newImages };
      });
      
      console.log('✅ Form state updated successfully');
      
      // Clear any previous errors for images
      if (errors.images) {
        setErrors(prev => {
          const newErrors = { ...prev };
          delete newErrors.images;
          return newErrors;
        });
      }
    } else {
      console.log('❌ Upload failed, form state not updated');
    }
    
    setIsUploading(false);
    
    // Clear the file input to allow re-uploading the same file
    e.target.value = '';
  };

  const handleUploadImage = async (file: File) => {
    if (!file) return null;
    if (file.size > MAX_FILE_SIZE) {
      toast({
        title: "File Too Large",
        description: "Maximum image size is 5MB",
        variant: "destructive",
      });
      return null;
    }
    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      toast({
        title: "Invalid File Type",
        description: "Only JPEG, PNG, and WebP images are allowed",
        variant: "destructive",
      });
      return null;
    }

    const uploadFormData = new FormData();
    uploadFormData.append('image', file);

    try {
      const response = await api.post('/uploads', uploadFormData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        params: {
          type: 'product'
        },
        timeout: 300000 // 5 minutes timeout for slow uploads
      });
      return response.data.imageUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      toast({
        title: "Upload Failed",
        description: "Failed to upload image. Please try again.",
        variant: "destructive",
      });
      return null;
    }
  };

  const handlePreviewImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingPreview(true);
    const url = await handleUploadImage(file);
    if (url) {
      setFormData(prev => ({
        ...prev,
        customizationOptions: {
          ...prev.customizationOptions,
          previewImage: url
        }
      }));
      toast({ title: "Success", description: "Preview image uploaded successfully" });
    }
    setIsUploadingPreview(false);
    e.target.value = '';
  };

  const handleFlowerGroupImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingFlowerGroup(true);
    const url = await handleUploadImage(file);
    if (url) {
      setFormData(prev => ({
        ...prev,
        customizationOptions: {
          ...prev.customizationOptions,
          flowerGroupImage: url
        }
      }));
      toast({ title: "Success", description: "Flower group image uploaded successfully" });
    }
    setIsUploadingFlowerGroup(false);
    e.target.value = '';
  };

  const handleChocolateGroupImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingChocolateGroup(true);
    const url = await handleUploadImage(file);
    if (url) {
      setFormData(prev => ({
        ...prev,
        customizationOptions: {
          ...prev.customizationOptions,
          chocolateGroupImage: url
        }
      }));
      toast({ title: "Success", description: "Chocolate group image uploaded successfully" });
    }
    setIsUploadingChocolateGroup(false);
    e.target.value = '';
  };

  const handleNewFlowerImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingNewFlower(true);
    const url = await handleUploadImage(file);
    if (url) {
      setNewFlowerAddon(prev => ({ ...prev, image: url }));
      toast({ title: "Success", description: "Flower image uploaded successfully" });
    }
    setIsUploadingNewFlower(false);
    e.target.value = '';
  };

  const handleNewChocolateImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingNewChocolate(true);
    const url = await handleUploadImage(file);
    if (url) {
      setNewChocolateAddon(prev => ({ ...prev, image: url }));
      toast({ title: "Success", description: "Chocolate image uploaded successfully" });
    }
    setIsUploadingNewChocolate(false);
    e.target.value = '';
  };

  const addImageField = () => {
    setFormData(prev => ({
      ...prev,
      images: [...prev.images, '']
    }));
    setUploadProgress(prev => [...prev, 0]);
  };

  const removeImageField = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
    setUploadProgress(prev => prev.filter((_, i) => i !== index));
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'price' || name === 'discount' || name === 'countInStock'
        ? Number(value)
        : value
    }));
  };

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPrice = Math.max(0, parseFloat(e.target.value) || 0);
    setFormData(prev => {
      if (prev.discountType === 'direct') {
        let calculatedPercent = 0;
        if (newPrice > 0 && prev.discountPrice && prev.discountPrice > 0 && prev.discountPrice < newPrice) {
          calculatedPercent = Number((((newPrice - prev.discountPrice) / newPrice) * 100).toFixed(2));
        }
        return {
          ...prev,
          price: newPrice,
          discount: calculatedPercent,
        };
      } else {
        const calculatedPrice = newPrice > 0 && prev.discount > 0
          ? Number((newPrice * (1 - prev.discount / 100)).toFixed(2))
          : newPrice;
        return {
          ...prev,
          price: newPrice,
          discountPrice: calculatedPrice,
        };
      }
    });
  };

  const handleDiscountModeChange = (mode: 'percentage' | 'direct') => {
    setFormData(prev => {
      let nextDiscountPrice = prev.discountPrice;
      let nextDiscount = prev.discount;

      if (mode === 'direct') {
        if (nextDiscountPrice === undefined || nextDiscountPrice === null || nextDiscountPrice <= 0) {
          if (prev.discount > 0 && prev.price > 0) {
            nextDiscountPrice = Number((prev.price * (1 - prev.discount / 100)).toFixed(2));
          } else {
            nextDiscountPrice = prev.price > 0 ? prev.price : 0;
          }
        }
        if (prev.price > 0 && nextDiscountPrice && nextDiscountPrice < prev.price) {
          nextDiscount = Number((((prev.price - nextDiscountPrice) / prev.price) * 100).toFixed(2));
        }
      } else {
        // Percentage mode
        if (prev.price > 0 && prev.discountPrice && prev.discountPrice > 0 && prev.discountPrice < prev.price) {
          nextDiscount = Number((((prev.price - prev.discountPrice) / prev.price) * 100).toFixed(2));
        }
      }

      return {
        ...prev,
        discountType: mode,
        discount: nextDiscount,
        discountPrice: nextDiscountPrice,
      };
    });
  };

  const handlePercentageChange = (percent: number) => {
    const clamped = Math.min(100, Math.max(0, percent));
    setFormData(prev => {
      const calculatedPrice = prev.price > 0 && clamped > 0
        ? Number((prev.price * (1 - clamped / 100)).toFixed(2))
        : prev.price;
      return {
        ...prev,
        discount: clamped,
        discountPrice: calculatedPrice,
      };
    });
  };

  const handleDirectPriceChange = (directPrice: number) => {
    const safePrice = Math.max(0, directPrice);
    setFormData(prev => {
      let calculatedPercent = 0;
      if (prev.price > 0 && safePrice > 0 && safePrice < prev.price) {
        calculatedPercent = Number((((prev.price - safePrice) / prev.price) * 100).toFixed(2));
      }
      return {
        ...prev,
        discountPrice: safePrice,
        discount: calculatedPercent,
      };
    });
  };

  const handleFlatDiscountDeduction = (flatAmount: number) => {
    const safeAmount = Math.max(0, flatAmount);
    setFormData(prev => {
      const targetPrice = Math.max(0, prev.price - safeAmount);
      let calculatedPercent = 0;
      if (prev.price > 0 && safeAmount > 0) {
        calculatedPercent = Math.min(100, Number(((safeAmount / prev.price) * 100).toFixed(2)));
      }
      return {
        ...prev,
        discountPrice: targetPrice,
        discount: calculatedPercent,
      };
    });
  };

  const handleSwitchChange = (name: string) => (checked: boolean) => {
    if (name === 'hasPriceVariants') {
      setFormData(prev => ({
        ...prev,
        hasPriceVariants: checked,
        priceVariants: checked ? prev.priceVariants : []
      }));
      
      // Clear any price variant related errors when disabling variants
      if (!checked) {
        setErrors(prev => {
          const newErrors = { ...prev };
          delete newErrors.priceVariants;
          return newErrors;
        });
      }
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: checked
      }));
    }
  };

  const handleCategoryChange = (value: string) => {
    const valLower = (value || '').toLowerCase();
    let newCatalogType = formData.catalogType;
    if (valLower.includes('cake')) newCatalogType = 'cake';
    else if (valLower.includes('plant')) newCatalogType = 'plant';
    else if (valLower.includes('chocolate')) newCatalogType = 'chocolate';
    else if (valLower.includes('combo')) newCatalogType = 'combo';
    else if (valLower.includes('hamper') || valLower.includes('basket')) newCatalogType = 'hamper';
    else if (valLower.includes('flower') || valLower.includes('bouquet') || valLower.includes('rose')) newCatalogType = 'bouquet';

    setFormData(prev => ({
      ...prev,
      category: value,
      catalogType: newCatalogType as any,
      subcategory: getSubcategories(value).some((sub) => sub.slug === prev.subcategory)
        ? prev.subcategory
        : ''
    }));
  };

  const handleSubcategoryChange = (value: string) => {
    setFormData(prev => ({
      ...prev,
      subcategory: value
    }));
  };

  // New handlers for multiple categories
  const handleAddCategory = (categoryToAdd: string) => {
    if (!categoryToAdd || formData.categories?.includes(categoryToAdd)) return;
    
    setFormData(prev => ({
      ...prev,
      categories: [...(prev.categories || []), categoryToAdd]
    }));
  };

  const handleRemoveCategory = (categoryToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      categories: (prev.categories || []).filter(cat => cat !== categoryToRemove)
    }));
  };

  const handleToggleOccasion = (occasionId: string) => {
    if (!occasionId) return;
    setFormData(prev => {
      const current = prev.occasionIds || [];
      const exists = current.includes(occasionId);
      return {
        ...prev,
        occasionIds: exists
          ? current.filter(id => id !== occasionId)
          : [...current, occasionId]
      };
    });
  };

  const handleAddOccasion = (occasionToAdd: string) => {
    if (!occasionToAdd || formData.occasionIds?.includes(occasionToAdd)) return;
    
    setFormData(prev => ({
      ...prev,
      occasionIds: [...(prev.occasionIds || []), occasionToAdd]
    }));
  };

  const handleRemoveOccasion = (occasionToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      occasionIds: (prev.occasionIds || []).filter(occ => occ !== occasionToRemove)
    }));
  };

  const getAvailableOccasions = () => {
    return dbOccasions
      .filter(occ => !(formData.occasionIds || []).includes(occ._id || (occ as any).id || ''))
      .map(occ => ({
        value: occ._id || (occ as any).id || '',
        label: occ.name
      }));
  };

  const getAvailableCategories = () => {
    const excluded = new Set([formData.category, formData.subcategory]);
    return dbCategories
      .filter(cat => !excluded.has(cat.slug))
      .filter(cat => !(formData.categories || []).includes(cat.slug))
      .map(cat => ({
        value: cat.slug,
        label: cat.name
      }));
  };

  const handleDetailChange = (index: number, value: string) => {
    setFormData(prev => {
      const newDetails = [...(prev.details || [])];
      newDetails[index] = value;
      return {
        ...prev,
        details: newDetails
      };
    });
  };

  const addDetail = () => {
    setFormData(prev => ({
      ...prev,
      details: [...(prev.details || []), '']
    }));
  };
  
  const removeDetail = (index: number) => {
    setFormData(prev => ({
      ...prev,
      details: (prev.details || []).filter((_, i) => i !== index)
    }));
  };

  const handleCareInstructionChange = (index: number, value: string) => {
    setFormData(prev => {
      const newInstructions = [...(prev.careInstructions || [])];
      newInstructions[index] = value;
      return {
        ...prev,
        careInstructions: newInstructions
      };
    });
  };

  const addCareInstruction = () => {
    setFormData(prev => ({
      ...prev,
      careInstructions: [...(prev.careInstructions || []), '']
    }));
  };
  
  const removeCareInstruction = (index: number) => {
    setFormData(prev => ({
      ...prev,
      careInstructions: (prev.careInstructions || []).filter((_, i) => i !== index)
    }));
  };

  const handleNewArrivalChange = (checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      isNewArrival: checked
    }));
  };

  const handleFeaturedChange = (checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      isFeatured: checked
    }));
  };

  const handleHiddenChange = (checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      hidden: checked
    }));
  };

  const handleSameDayChange = (checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      sameDay: checked
    }));
  };

  const handleComboSubcategoryChange = (value: string) => {
    setFormData(prev => ({
      ...prev,
      comboSubcategory: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateForm();
    
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      setIsLoading(true);
      
      const productData = {
        ...formData,
        discount: Number(formData.discount) || 0,
        discountType: formData.discountType || 'percentage',
        discountPrice: formData.discountPrice !== undefined && formData.discountPrice !== null && !isNaN(Number(formData.discountPrice))
          ? Number(formData.discountPrice)
          : undefined,
        comboSubcategory: formData.comboSubcategory || '', // <-- ensure it's included
        // Send both keys so backend variants persist consistently.
        isNew: Boolean(formData.isNewArrival),
        isNewArrival: Boolean(formData.isNewArrival),
        isFeatured: Boolean(formData.isFeatured),
        hidden: Boolean(formData.hidden),
        isCustomizable: Boolean(formData.isCustomizable),
        hasPriceVariants: Boolean(formData.hasPriceVariants || (Array.isArray(formData.priceVariants) && formData.priceVariants.length > 0)),
        priceVariants: formData.priceVariants || [],
        subcategory: formData.subcategory || '',
        categories: formData.categories || [],
        videos: formData.videos || [],
        personalizationEnabled: Boolean(formData.personalizationEnabled),
        personalizationType: formData.personalizationType || 'name',
        fieldLabel: formData.fieldLabel || '',
        placeholder: formData.placeholder || '',
        minCharacters: formData.minCharacters !== undefined ? Number(formData.minCharacters) : 1,
        maxCharacters: formData.maxCharacters !== undefined ? Number(formData.maxCharacters) : 10,
        allowedCharacters: formData.allowedCharacters || {
          alphabets: true,
          numbers: false,
          spaces: true,
          hyphen: false,
          ampersand: false,
          period: false,
          emoji: false
        },
        personalizationRequired: Boolean(formData.personalizationRequired),
        textTransform: formData.textTransform || 'original',
        helperText: formData.helperText || '',
        pricePerCharacter: formData.pricePerCharacter !== undefined ? Number(formData.pricePerCharacter) : 0,
        baseIncludedCharacters: formData.baseIncludedCharacters !== undefined ? Number(formData.baseIncludedCharacters) : 0,
        maxExtraPrice: formData.maxExtraPrice !== undefined ? Number(formData.maxExtraPrice) : 0,
        customizationOptions: formData.isCustomizable ? {
          allowPhotoUpload: Boolean(formData.customizationOptions?.allowPhotoUpload),
          allowNumberInput: Boolean(formData.customizationOptions?.allowNumberInput),
          numberInputLabel: formData.customizationOptions?.numberInputLabel || "Enter number",
          allowMessageCard: Boolean(formData.customizationOptions?.allowMessageCard),
          messageCardPrice: Number(formData.customizationOptions?.messageCardPrice) || 0,
          addons: {
            flowers: (formData.customizationOptions?.addons?.flowers || []).map(f => ({
              ...f,
              image: formData.customizationOptions?.useSameFlowerImage 
                ? (formData.customizationOptions?.flowerGroupImage || "") 
                : (f.image || "")
            })),
            chocolates: (formData.customizationOptions?.addons?.chocolates || []).map(c => ({
              ...c,
              image: formData.customizationOptions?.useSameChocolateImage 
                ? (formData.customizationOptions?.chocolateGroupImage || "") 
                : (c.image || "")
            }))
          },
          previewImage: formData.customizationOptions?.previewImage || "",
          useSameFlowerImage: Boolean(formData.customizationOptions?.useSameFlowerImage),
          flowerGroupImage: formData.customizationOptions?.flowerGroupImage || "",
          useSameChocolateImage: Boolean(formData.customizationOptions?.useSameChocolateImage),
          chocolateGroupImage: formData.customizationOptions?.chocolateGroupImage || ""
        } : undefined,
        seasonalCampaigns: formData.seasonalCampaigns || [],
        campaignSettings: formData.campaignSettings || {},
        occasionIds: formData.occasionIds || [],
        cakeAttributes: isCakeProductType ? (
          formData.cakeAttributes ? {
            ...formData.cakeAttributes,
            availableSizes: Array.isArray(formData.priceVariants) && formData.priceVariants.length > 0
              ? formData.priceVariants.map(v => v.label || v.size || v.name)
              : (formData.cakeAttributes.availableSizes || [])
          } : formData.cakeAttributes
        ) : undefined,
        plantAttributes: formData.plantAttributes,
        chocolateAttributes: formData.chocolateAttributes,
        hamperAttributes: formData.hamperAttributes,
        comboAttributes: formData.comboAttributes,
        catalogType: isBouquetProduct ? 'bouquet' : (isCakeProductType ? 'cake' : (
          formData.catalogType || (
            formData.category === 'combos' ||
            formData.category?.toLowerCase().includes('combo') ||
            (Array.isArray(formData.comboAttributes?.comboProducts) && formData.comboAttributes.comboProducts.length > 0)
              ? 'combo'
              : (formData.category?.toLowerCase().includes('cake') ? 'cake' : (formData.category?.toLowerCase().includes('plant') ? 'plant' : (formData.category?.toLowerCase().includes('chocolate') ? 'chocolate' : 'bouquet')))
          )
        )),
      };
      
      if (isEditMode) {
        await productService.updateProduct(id, productData);
        toast({
          title: "Success",
          description: "Product updated successfully",
          variant: "default",
        });
      } else {
        await productService.createProduct(productData);
        toast({
          title: "Success",
          description: "Product created successfully",
          variant: "default",
        });
      }
      navigate(getProductsListRoute());
    } catch (error) {
      console.error('Error saving product:', error);
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 401) {
          toast({
            title: "Authentication Error",
            description: "You are not authorized. Please log in again.",
            variant: "destructive",
          });
          localStorage.removeItem('userData');
          sessionStorage.removeItem('userData');
          setTimeout(() => {
            navigate('/login');
          }, 2000);
        } else {
          toast({
            title: "Error",
            description: error.response?.data?.message || "Failed to save product. Please try again.",
            variant: "destructive",
          });
        }
      } else {
        toast({
          title: "Error",
          description: "An unexpected error occurred. Please try again.",
          variant: "destructive",
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const addFlowerAddon = () => {
    if (newFlowerAddon.name && newFlowerAddon.price > 0) {
      setFormData(prev => ({
        ...prev,
        customizationOptions: {
          ...prev.customizationOptions,
          addons: {
            ...prev.customizationOptions.addons,
            flowers: [...prev.customizationOptions.addons.flowers, { ...newFlowerAddon, type: 'flower' }]
          }
        }
      }));
      setNewFlowerAddon({ name: "", price: 0, image: "" });
    }
  };

  const addChocolateAddon = () => {
    if (newChocolateAddon.name && newChocolateAddon.price > 0) {
      setFormData(prev => ({
        ...prev,
        customizationOptions: {
          ...prev.customizationOptions,
          addons: {
            ...prev.customizationOptions.addons,
            chocolates: [...prev.customizationOptions.addons.chocolates, { ...newChocolateAddon, type: 'chocolate' }]
          }
        }
      }));
      setNewChocolateAddon({ name: "", price: 0, image: "" });
    }
  };

  const removeAddon = (type: 'flower' | 'chocolate', index: number) => {
    setFormData(prev => ({
      ...prev,
      customizationOptions: {
        ...prev.customizationOptions,
        addons: {
          ...prev.customizationOptions.addons,
          [type === 'flower' ? 'flowers' : 'chocolates']: prev.customizationOptions.addons[type === 'flower' ? 'flowers' : 'chocolates'].filter((_, i) => i !== index)
        }
      }
    }));
  };

  // Combo item handlers
  const addComboItem = () => {
    if (newComboItem.name.trim() && newComboItem.price >= 0) {
      setFormData(prev => ({
        ...prev,
        comboItems: [...(prev.comboItems || []), { ...newComboItem }]
      }));
      setNewComboItem({
        name: "",
        description: "",
        image: "",
        price: 0,
        quantity: 1,
        notes: "",
        customizationOptions: {
          allowMessage: false,
          messageLabel: "Message",
          allowColorChoice: false,
          colorOptions: [],
          allowSizeChoice: false,
          sizeOptions: [],
          allowQuantity: false,
          maxQuantity: 1,
          allowPhotoUpload: false,
          allowCustomText: false,
          customTextLabel: "Custom Text",
          allowAddons: false,
          addonOptions: [],
          allowVariants: false,
          variantLabel: "Size",
          variants: []
        }
      });
    }
  };

  const removeComboItem = (index: number) => {
    setFormData(prev => ({
      ...prev,
      comboItems: (prev.comboItems || []).filter((_, i) => i !== index)
    }));
  };

  const updateComboItem = (index: number, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      comboItems: (prev.comboItems || []).map((item, i) => 
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const updateComboItemCustomization = (itemIndex: number, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      comboItems: (prev.comboItems || []).map((item, i) => 
        i === itemIndex ? {
          ...item,
          customizationOptions: {
            ...item.customizationOptions,
            [field]: value
          }
        } : item
      )
    }));
  };

  const addColorOption = (itemIndex: number) => {
    if (newColorOption.trim()) {
      setFormData(prev => ({
        ...prev,
        comboItems: (prev.comboItems || []).map((item, i) => 
          i === itemIndex ? {
            ...item,
            customizationOptions: {
              ...item.customizationOptions,
              colorOptions: [...item.customizationOptions.colorOptions, newColorOption.trim()]
            }
          } : item
        )
      }));
      setNewColorOption("");
    }
  };

  const removeColorOption = (itemIndex: number, colorIndex: number) => {
    setFormData(prev => ({
      ...prev,
      comboItems: (prev.comboItems || []).map((item, i) => 
        i === itemIndex ? {
          ...item,
          customizationOptions: {
            ...item.customizationOptions,
            colorOptions: item.customizationOptions.colorOptions.filter((_, ci) => ci !== colorIndex)
          }
        } : item
      )
    }));
  };

  const addSizeOption = (itemIndex: number) => {
    if (newSizeOption.trim()) {
      setFormData(prev => ({
        ...prev,
        comboItems: (prev.comboItems || []).map((item, i) => 
          i === itemIndex ? {
            ...item,
            customizationOptions: {
              ...item.customizationOptions,
              sizeOptions: [...item.customizationOptions.sizeOptions, newSizeOption.trim()]
            }
          } : item
        )
      }));
      setNewSizeOption("");
    }
  };

  const removeSizeOption = (itemIndex: number, sizeIndex: number) => {
    setFormData(prev => ({
      ...prev,
      comboItems: (prev.comboItems || []).map((item, i) => 
        i === itemIndex ? {
          ...item,
          customizationOptions: {
            ...item.customizationOptions,
            sizeOptions: item.customizationOptions.sizeOptions.filter((_, si) => si !== sizeIndex)
          }
        } : item
      )
    }));
  };

  const addAddonOption = (itemIndex: number) => {
    if (newAddonOption.trim()) {
      setFormData(prev => ({
        ...prev,
        comboItems: (prev.comboItems || []).map((item, i) => 
          i === itemIndex ? {
            ...item,
            customizationOptions: {
              ...item.customizationOptions,
              addonOptions: [...item.customizationOptions.addonOptions, newAddonOption.trim()]
            }
          } : item
        )
      }));
      setNewAddonOption("");
    }
  };

  const removeAddonOption = (itemIndex: number, addonIndex: number) => {
    setFormData(prev => ({
      ...prev,
      comboItems: (prev.comboItems || []).map((item, i) => 
        i === itemIndex ? {
          ...item,
          customizationOptions: {
            ...item.customizationOptions,
            addonOptions: item.customizationOptions.addonOptions.filter((_, ai) => ai !== addonIndex)
          }
        } : item
      )
    }));
  };

  // Variant handlers
  const addVariant = (itemIndex: number) => {
    if (newVariant.name.trim() && newVariant.price >= 0) {
      setFormData(prev => ({
        ...prev,
        comboItems: (prev.comboItems || []).map((item, i) => 
          i === itemIndex ? {
            ...item,
            customizationOptions: {
              ...item.customizationOptions,
              variants: [...(item.customizationOptions.variants || []), { ...newVariant }]
            }
          } : item
        )
      }));
      setNewVariant({ name: "", price: 0, description: "" });
    }
  };

  const removeVariant = (itemIndex: number, variantIndex: number) => {
    setFormData(prev => ({
      ...prev,
      comboItems: (prev.comboItems || []).map((item, i) => 
        i === itemIndex ? {
          ...item,
          customizationOptions: {
            ...item.customizationOptions,
            variants: (item.customizationOptions.variants || []).filter((_, index) => index !== variantIndex)
          }
        } : item
      )
    }));
  };

  // Calculate total combo price
  const calculateComboTotalPrice = useCallback(() => {
    if (formData.category !== "combos" || !formData.comboItems || formData.comboItems.length === 0) {
      return formData.price;
    }

    let total = formData.price; // Base price

    // Add individual item prices
    formData.comboItems.forEach(item => {
      total += item.price * item.quantity;
    });

    return total;
  }, [formData.category, formData.price, formData.comboItems]);

  // Update total price when combo items change
  useEffect(() => {
    const total = calculateComboTotalPrice();
    setComboTotalPrice(total);
  }, [calculateComboTotalPrice]);

  const handlePriceVariantChange = (field: keyof PriceVariant, value: string | number) => {
    setNewPriceVariant(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const addPriceVariant = () => {
    if (!newPriceVariant.label.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter a label for the variant",
        variant: "destructive"
      });
      return;
    }

    if (newPriceVariant.price <= 0) {
      toast({
        title: "Validation Error",
        description: "Please enter a price greater than 0",
        variant: "destructive"
      });
      return;
    }

    if (newPriceVariant.stock < 0) {
      toast({
        title: "Validation Error",
        description: "Stock cannot be negative",
        variant: "destructive"
      });
      return;
    }

    // Check for duplicate labels
    if (formData.priceVariants.some(variant => variant.label.toLowerCase() === newPriceVariant.label.toLowerCase())) {
      toast({
        title: "Validation Error",
        description: "A variant with this label already exists",
        variant: "destructive"
      });
      return;
    }

    setFormData(prev => ({
      ...prev,
      priceVariants: [...(prev.priceVariants || []), { ...newPriceVariant }]
    }));

    setNewPriceVariant({
      label: '',
      detail: '',
      price: 0,
      discountPrice: undefined,
      stock: 0
    });

    // Clear any existing price variant errors
    if (errors.priceVariants) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors.priceVariants;
        return newErrors;
      });
    }

    toast({
      title: "Success",
      description: `Added variant: ${newPriceVariant.label}`,
      variant: "default"
    });
  };

  const handleStartEditVariant = (index: number) => {
    setEditingVariantIndex(index);
    const variant = formData.priceVariants[index];
    setEditingVariantData({
      label: variant.label,
      detail: variant.detail || variant.description || '',
      price: variant.price,
      discountPrice: variant.discountPrice,
      stock: variant.stock,
    });
  };

  const handleCancelEditVariant = () => {
    setEditingVariantIndex(null);
    setEditingVariantData({
      label: '',
      detail: '',
      price: 0,
      discountPrice: undefined,
      stock: 0,
    });
  };

  const handleSaveEditVariant = (index: number) => {
    const trimmedLabel = editingVariantData.label.trim();
    if (!trimmedLabel) {
      toast({
        title: "Validation Error",
        description: "Please enter a label for the variant",
        variant: "destructive"
      });
      return;
    }

    if (Number(editingVariantData.price) <= 0) {
      toast({
        title: "Validation Error",
        description: "Please enter a price greater than 0",
        variant: "destructive"
      });
      return;
    }

    if (Number(editingVariantData.stock) < 0) {
      toast({
        title: "Validation Error",
        description: "Stock cannot be negative",
        variant: "destructive"
      });
      return;
    }

    // Check for duplicate labels with other variants
    const isDuplicate = formData.priceVariants.some((v, i) => i !== index && v.label.toLowerCase() === trimmedLabel.toLowerCase());
    if (isDuplicate) {
      toast({
        title: "Validation Error",
        description: "Another variant with this label already exists",
        variant: "destructive"
      });
      return;
    }

    setFormData(prev => {
      const updated = [...(prev.priceVariants || [])];
      updated[index] = {
        ...updated[index],
        label: trimmedLabel,
        detail: editingVariantData.detail ? editingVariantData.detail.trim() : undefined,
        description: editingVariantData.detail ? editingVariantData.detail.trim() : undefined,
        price: Number(editingVariantData.price),
        discountPrice: (editingVariantData.discountPrice !== undefined && editingVariantData.discountPrice !== null && (editingVariantData.discountPrice as any) !== '')
          ? Number(editingVariantData.discountPrice)
          : undefined,
        stock: Number(editingVariantData.stock) || 0,
      };
      return {
        ...prev,
        priceVariants: updated,
      };
    });

    setEditingVariantIndex(null);
    toast({
      title: "Variant Updated",
      description: `Updated variant: ${trimmedLabel}`,
      variant: "default"
    });
  };

  const isBouquet2VariantsActive = Boolean(
    formData.hasPriceVariants &&
    formData.priceVariants &&
    formData.priceVariants.length === 2 &&
    formData.priceVariants.some(v => (v.label || '').toLowerCase().includes('standard')) &&
    formData.priceVariants.some(v => (v.label || '').toLowerCase().includes('deluxe'))
  );

  const applyBouquet2VariantsPreset = () => {
    const basePrice = Number(formData.price) > 0 ? Number(formData.price) : 899;
    const baseStock = Number(formData.countInStock !== undefined && formData.countInStock !== null ? formData.countInStock : 20);
    const baseDiscount = Number(formData.discount) || 0;

    const standardPrice = basePrice;
    const standardDiscountPrice = formData.discountPrice !== undefined && formData.discountPrice !== null && Number(formData.discountPrice) > 0
      ? Number(formData.discountPrice)
      : (baseDiscount > 0 ? Math.round(standardPrice * (1 - baseDiscount / 100)) : undefined);

    const deluxePrice = Math.round(basePrice * 1.45);
    const deluxeDiscountPrice = baseDiscount > 0
      ? Math.round(deluxePrice * (1 - baseDiscount / 100))
      : undefined;

    const titleLower = String(formData.title || '').toLowerCase();
    let standardDetail = '6 Orchids';
    let deluxeDetail = '8 Orchids';

    if (titleLower.includes('rose')) {
      standardDetail = '10 Red Roses';
      deluxeDetail = '15 Red Roses & Fillers';
    } else if (titleLower.includes('lily') || titleLower.includes('lilies')) {
      standardDetail = '3 Asiatic Lilies';
      deluxeDetail = '5 Asiatic Lilies';
    } else if (titleLower.includes('carnation')) {
      standardDetail = '10 Carnations';
      deluxeDetail = '15 Carnations & Fillers';
    } else if (!titleLower.includes('orchid')) {
      standardDetail = '6 Stems Standard Bouquet';
      deluxeDetail = '8 Stems Deluxe Bouquet';
    }

    const standardVariant: PriceVariant = {
      label: 'Standard',
      detail: standardDetail,
      description: standardDetail,
      price: standardPrice,
      discountPrice: standardDiscountPrice,
      stock: baseStock,
    };

    const deluxeVariant: PriceVariant = {
      label: 'Deluxe',
      detail: deluxeDetail,
      description: deluxeDetail,
      badge: 'Deluxe Bloom',
      price: deluxePrice,
      discountPrice: deluxeDiscountPrice,
      stock: baseStock,
    };

    setFormData(prev => ({
      ...prev,
      hasPriceVariants: true,
      priceVariants: [standardVariant, deluxeVariant],
    }));

    setEditingVariantIndex(null);

    toast({
      title: "2 Bouquet Variants Activated",
      description: "Standard & Deluxe bouquet variants populated. You can edit their prices and stock below.",
      variant: "default",
    });
  };

  const handleToggleBouquet2Variants = (checked: boolean) => {
    if (checked) {
      applyBouquet2VariantsPreset();
    } else {
      setFormData(prev => ({
        ...prev,
        hasPriceVariants: false,
        priceVariants: [],
      }));
      setEditingVariantIndex(null);
      toast({
        title: "Bouquet Variants Disabled",
        description: "Single bouquet pricing restored.",
      });
    }
  };

  const removePriceVariant = (index: number) => {
    setFormData(prev => ({
      ...prev,
      priceVariants: prev.priceVariants.filter((_, i) => i !== index)
    }));
    if (editingVariantIndex === index) {
      setEditingVariantIndex(null);
    } else if (editingVariantIndex !== null && editingVariantIndex > index) {
      setEditingVariantIndex(prev => (prev !== null ? prev - 1 : null));
    }
  };

  // Show loading state while data is being fetched in edit mode
  if (isEditMode && !isDataLoaded) {
    return (
      <div className="container mx-auto py-8">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate(getProductsListRoute())}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <h1 className="text-2xl font-bold">Edit Product</h1>
          </div>
        </div>
        
        <div className="flex items-center justify-center py-20">
          <div className="flex items-center space-x-2">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span>Loading product data...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl 2xl:max-w-9xl 3xl:max-w-11xl 4xl:max-w-qhd mx-auto py-6 px-4 sm:px-6 2xl:px-8 space-y-6">
      {/* Neumorphic Header Bar */}
      <PageHeader
        title={isEditMode ? (formData.title || 'Edit Product') : 'Add New Product'}
        subtitle={isEditMode ? 'Update product pricing, inventory, categories, media, and specialized details.' : 'Create a premium product listing with variants, custom options, and media.'}
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Catalog', href: getProductsListRoute() },
          { label: isEditMode ? 'Edit Product' : 'Add New' },
        ]}
        statusBadge={{
          label: isEditMode ? 'Editing Catalog Entry' : 'New Catalog Item',
          variant: isEditMode ? 'success' : 'rose',
        }}
        actions={
          <div className="flex items-center gap-3 shrink-0">
            <SoftButton
              type="button"
              variant="secondary"
              onClick={() => navigate(getProductsListRoute())}
            >
              Cancel
            </SoftButton>
            <SoftButton
              type="submit"
              variant="primary"
              disabled={isLoading || isUploading}
              onClick={handleSubmit}
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-1.5" />
                  Saving...
                </>
              ) : (
                <>
                  <Wand2 className="h-4 w-4 mr-1.5" />
                  {isEditMode ? 'Save Changes' : 'Publish Product'}
                </>
              )}
            </SoftButton>
          </div>
        }
      />

      <form onSubmit={handleSubmit} className="space-y-8 pb-10">

        {/* Basic Information */}
        <Card className="rounded-2xl border border-slate-200/60 dark:border-slate-800 bg-[#edf1f7] dark:bg-slate-900 shadow-[6px_6px_14px_rgba(163,177,198,0.25),-6px_-6px_14px_rgba(255,255,255,0.7)] dark:shadow-[6px_6px_14px_rgba(0,0,0,0.4),-6px_-6px_14px_rgba(30,41,59,0.3)] overflow-hidden">
          <CardHeader className="bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800/80 py-4 px-6">
            <CardTitle className="flex items-center gap-3 text-slate-900 dark:text-slate-100 text-lg font-bold">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
                <Hash className="h-4.5 w-4.5" />
              </div>
              Basic Information
            </CardTitle>
            <CardDescription className="text-xs text-slate-500 dark:text-slate-400">Enter title, description, baseline pricing, and available inventory stock.</CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-4">

            <div className="space-y-2">
              <Label htmlFor="title">Product Title *</Label>
              <Input
                id="title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="Enter product title"
              />
              {errors.title && (
                <p className="text-sm text-red-500">{errors.title}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Enter product description"
                rows={4}
              />
              {errors.description && (
                <p className="text-sm text-red-500">{errors.description}</p>
              )}
            </div>

            {/* 💐 Connect Bouquet & 🎂 Cake Combo Section */}
            {(formData.catalogType === 'combo' ||
              formData.category === 'combos' ||
              formData.category?.toLowerCase().includes('combo') ||
              formData.subcategory?.toLowerCase().includes('combo') ||
              formData.categories?.some(c => String(c).toLowerCase().includes('combo')) ||
              formData.title?.toLowerCase().includes('combo') ||
              formData.description?.toLowerCase().includes('combo') ||
              (Array.isArray(formData.comboAttributes?.comboProducts) && formData.comboAttributes.comboProducts.length > 0) ||
              (Array.isArray((formData as any).hamperAttributes?.hamperItems) && (formData as any).hamperAttributes.hamperItems.length > 0) ||
              (Array.isArray((formData as any).comboItems) && (formData as any).comboItems.length > 0)) ? (
              <div className="pt-1 pb-1">
                <ComboFormSection formData={formData} setFormData={setFormData} />
              </div>
            ) : (
              <div className="flex items-center justify-between p-3 rounded-xl border border-dashed border-rose-200 bg-rose-50/40 text-xs">
                <span className="text-slate-600 font-medium flex items-center gap-1.5">
                  <Gift className="w-4 h-4 text-rose-500" />
                  Building a Bouquet + Cake Combo package?
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setFormData(prev => ({
                    ...prev,
                    catalogType: 'combo',
                    category: 'combos',
                    categories: Array.from(new Set([...(prev.categories || []), 'combos']))
                  }))}
                  className="h-7 text-xs font-bold text-rose-600 border-rose-300 hover:bg-rose-100 bg-white"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" /> Connect Bouquet & Cake
                </Button>
              </div>
            )}

            {/* Calculated Price Notice */}
            {formData.comboAttributes?.comboProducts && formData.comboAttributes.comboProducts.length >= 2 && (
              <div className="p-3 rounded-xl bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border border-emerald-200 flex items-center justify-between text-xs text-emerald-900 font-semibold shadow-2xs">
                <span className="flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    Regular Price auto-calculated from {formData.comboAttributes.comboProducts[0]?.name} (₹{formData.comboAttributes.comboProducts[0]?.price}) + {formData.comboAttributes.comboProducts[1]?.name} (₹{formData.comboAttributes.comboProducts[1]?.price})
                  </span>
                </span>
                <Badge className="bg-emerald-600 text-white text-[10px] font-extrabold uppercase shrink-0">
                  Calculated Both Products
                </Badge>
              </div>
            )}

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="price" className="flex items-center gap-1.5 font-medium">
                  <IndianRupee className="h-4 w-4 text-emerald-600" />
                  Regular Price (₹) *
                </Label>
                <Input
                  id="price"
                  name="price"
                  type="number"
                  value={formData.price === 0 ? '' : formData.price}
                  onChange={handlePriceChange}
                  placeholder="Enter regular price"
                  min="0"
                  step="0.01"
                />
                {errors.price && (
                  <p className="text-sm text-red-500">{errors.price}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="countInStock" className="font-medium">Stock Quantity *</Label>
                <Input
                  id="countInStock"
                  name="countInStock"
                  type="number"
                  value={formData.countInStock === 0 ? '' : formData.countInStock}
                  onChange={handleInputChange}
                  placeholder="Enter stock quantity"
                  min="0"
                />
                {errors.countInStock && (
                  <p className="text-sm text-red-500">{errors.countInStock}</p>
                )}
              </div>
            </div>

            {/* Discount Configuration Card with 2 Options */}
            <div className="rounded-xl border border-pink-200/80 bg-gradient-to-br from-pink-50/40 via-white to-purple-50/30 p-4 md:p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-pink-100">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-pink-100 text-pink-700 font-bold text-xs">
                      %
                    </span>
                    <h4 className="font-semibold text-slate-800 text-sm md:text-base">Discount Options</h4>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Select discount mode: percentage (%) or direct discounted selling price (₹)
                  </p>
                </div>

                {/* 2 Options Segmented Selector */}
                <div className="inline-flex p-1 bg-slate-200/80 rounded-lg text-xs font-medium self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => handleDiscountModeChange('percentage')}
                    className={cn(
                      "flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all font-medium",
                      formData.discountType !== 'direct'
                        ? "bg-white text-pink-700 shadow-sm font-semibold"
                        : "text-slate-600 hover:text-slate-900"
                    )}
                  >
                    <span>Discount as %</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDiscountModeChange('direct')}
                    className={cn(
                      "flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all font-medium",
                      formData.discountType === 'direct'
                        ? "bg-white text-pink-700 shadow-sm font-semibold"
                        : "text-slate-600 hover:text-slate-900"
                    )}
                  >
                    <span>Direct Discount Price</span>
                  </button>
                </div>
              </div>

              {/* Option 1: Percentage Discount */}
              {formData.discountType !== 'direct' ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                    <div className="space-y-2">
                      <Label htmlFor="discount" className="text-xs font-semibold uppercase tracking-wider text-slate-600 flex items-center justify-between">
                        <span>Discount Percentage (%)</span>
                        {formData.discount > 0 && (
                          <span className="text-pink-600 font-bold lowercase">
                            {formData.discount}% off
                          </span>
                        )}
                      </Label>
                      <div className="relative">
                        <Input
                          id="discount"
                          name="discount"
                          type="number"
                          value={formData.discount === 0 ? '' : formData.discount}
                          onChange={(e) => handlePercentageChange(parseFloat(e.target.value) || 0)}
                          placeholder="e.g. 20"
                          min="0"
                          max="100"
                          step="0.1"
                          className="pr-8"
                        />
                        <span className="absolute right-3 top-2.5 text-xs font-bold text-slate-400">%</span>
                      </div>
                      {/* Quick preset buttons */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {[0, 10, 15, 20, 25, 30, 50].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => handlePercentageChange(preset)}
                            className={cn(
                              "text-[11px] px-2 py-0.5 rounded border transition-colors",
                              formData.discount === preset
                                ? "bg-pink-600 text-white border-pink-600 font-bold"
                                : "bg-white text-slate-600 border-slate-200 hover:border-pink-300 hover:text-pink-600"
                            )}
                          >
                            {preset === 0 ? 'No discount' : `${preset}%`}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Live Calculation Preview */}
                    <div className="rounded-lg border border-slate-200 bg-white p-3.5 space-y-2 text-xs shadow-sm">
                      <div className="flex justify-between text-slate-500">
                        <span>Regular Price:</span>
                        <span className="font-semibold text-slate-700">₹{formData.price || 0}</span>
                      </div>
                      <div className="flex justify-between text-slate-500">
                        <span>Discount ({formData.discount || 0}%):</span>
                        <span className="font-semibold text-pink-600">
                          - ₹{formData.price && formData.discount ? Number(((formData.price * formData.discount) / 100).toFixed(2)) : 0}
                        </span>
                      </div>
                      <Separator className="my-1.5" />
                      <div className="flex justify-between items-center text-sm font-bold text-slate-900">
                        <span>Final Selling Price:</span>
                        <span className="text-base text-emerald-600">
                          ₹{formData.price ? (formData.discount ? Number((formData.price * (1 - formData.discount / 100)).toFixed(2)) : formData.price) : 0}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* Option 2: Direct Discount Price */
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                    <div className="space-y-2">
                      <Label htmlFor="directDiscountPrice" className="text-xs font-semibold uppercase tracking-wider text-slate-600 flex items-center justify-between">
                        <span>Direct Discount Price (₹)</span>
                        <span className="text-muted-foreground font-normal text-[11px]">Final price customer pays</span>
                      </Label>
                      <div className="relative">
                        <Input
                          id="directDiscountPrice"
                          name="directDiscountPrice"
                          type="number"
                          value={formData.discountPrice === undefined || formData.discountPrice === 0 ? '' : formData.discountPrice}
                          onChange={(e) => handleDirectPriceChange(parseFloat(e.target.value) || 0)}
                          placeholder={formData.price > 0 ? `e.g. ${Math.round(formData.price * 0.8)}` : "Enter discounted price"}
                          min="0"
                          step="0.01"
                          className="pl-7"
                        />
                        <span className="absolute left-2.5 top-2.5 text-xs font-bold text-slate-400">₹</span>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-muted-foreground pt-1">
                        <span>Quick deduction:</span>
                        {[50, 100, 200, 500].map(amt => (
                          <button
                            key={amt}
                            type="button"
                            onClick={() => handleFlatDiscountDeduction(amt)}
                            className="px-1.5 py-0.5 rounded bg-slate-100 hover:bg-pink-50 hover:text-pink-600 text-slate-700 font-medium border border-slate-200"
                          >
                            -₹{amt}
                          </button>
                        ))}
                      </div>
                      {formData.discountPrice !== undefined && formData.discountPrice >= formData.price && formData.price > 0 && (
                        <p className="text-xs text-amber-600 font-medium flex items-center gap-1 mt-1">
                          <AlertCircle className="h-3 w-3" />
                          Discount price should be less than regular price (₹{formData.price})
                        </p>
                      )}
                    </div>

                    {/* Live Calculation Preview */}
                    <div className="rounded-lg border border-slate-200 bg-white p-3.5 space-y-2 text-xs shadow-sm">
                      <div className="flex justify-between text-slate-500">
                        <span>Regular Price:</span>
                        <span className="font-semibold text-slate-700">₹{formData.price || 0}</span>
                      </div>
                      <div className="flex justify-between text-slate-500">
                        <span>Discounted Selling Price:</span>
                        <span className="font-semibold text-emerald-600">
                          ₹{formData.discountPrice || formData.price || 0}
                        </span>
                      </div>
                      <div className="flex justify-between text-slate-500">
                        <span>Customer Saves:</span>
                        <span className="font-semibold text-pink-600">
                          ₹{formData.price && formData.discountPrice && formData.price > formData.discountPrice ? Number((formData.price - formData.discountPrice).toFixed(2)) : 0} ({formData.discount || 0}% OFF)
                        </span>
                      </div>
                      <Separator className="my-1.5" />
                      <div className="flex justify-between items-center text-sm font-bold text-slate-900">
                        <span>Final Selling Price:</span>
                        <span className="text-base text-emerald-600">
                          ₹{formData.discountPrice || formData.price || 0}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Price Variants */}
        <Card className="border-2 border-dashed border-purple-200 bg-gradient-to-br from-purple-50/50 to-pink-50/30 dark:bg-slate-900 shadow-sm rounded-2xl overflow-hidden">
          <CardHeader className="bg-purple-50/50 dark:bg-purple-950/30 border-b border-purple-100 dark:border-purple-900/50 py-4 px-6">
            <CardTitle className="flex items-center gap-3 text-purple-900 dark:text-purple-200 text-lg font-bold">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-100 text-purple-600">
                <IndianRupee className="h-5 w-5" />
              </div>
              {isBouquetProduct ? "Bouquet Size & Price Variants" : (isCakeProductType ? "Cake Weight & Price Variants" : "Price Variants")}
            </CardTitle>
            <CardDescription className="text-purple-700 dark:text-purple-300 text-xs">
              {isBouquetProduct 
                ? "Configure size options for bouquets (e.g. Standard vs Deluxe with extra stems). Independent of cake weights."
                : "Add multiple price variants for different sizes or quantities with independent pricing and discounts."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            {/* Bouquet 2-Variant Toggle Preset */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-xl border border-pink-200 bg-gradient-to-r from-pink-50/80 via-purple-50/40 to-pink-50/80 dark:from-pink-950/20 dark:to-purple-950/20 gap-3 shadow-xs">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xl">🌸</span>
                  <Label htmlFor="bouquet2VariantsToggle" className="text-sm font-bold text-pink-950 dark:text-pink-100 cursor-pointer">
                    Bouquet 2-Size Variants (Standard & Deluxe)
                  </Label>
                  <Badge variant="outline" className="text-[11px] bg-pink-100 text-pink-700 border-pink-300 font-semibold">
                    2 Sizes Preset
                  </Badge>
                </div>
                <p className="text-xs text-pink-800/80 dark:text-pink-300/80 leading-relaxed">
                  Toggle on to automatically set 2 bouquet sizes: <strong>Standard</strong> (regular price) and <strong>Deluxe</strong> (extra stems). These are strictly bouquet variants and will not be mixed with cake weights.
                </p>
              </div>
              <div className="flex items-center gap-2.5 self-end sm:self-auto shrink-0">
                {isBouquet2VariantsActive && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={applyBouquet2VariantsPreset}
                    className="h-8 text-xs font-semibold text-pink-700 border-pink-300 hover:bg-pink-100 bg-white"
                  >
                    Reset 2 Sizes
                  </Button>
                )}
                <Switch
                  id="bouquet2VariantsToggle"
                  checked={isBouquet2VariantsActive}
                  onCheckedChange={handleToggleBouquet2Variants}
                />
              </div>
            </div>

            {/* Main Toggle */}
            <div className="flex items-center justify-between rounded-lg border border-purple-200 bg-white p-4">
              <div className="flex items-center space-x-3">
                <Switch
                  id="hasPriceVariants"
                  checked={formData.hasPriceVariants}
                  onCheckedChange={(checked) => handleSwitchChange('hasPriceVariants')(checked)}
                />
                <div>
                  <Label htmlFor="hasPriceVariants" className="text-base font-medium">Enable Price Variants</Label>
                  <p className="text-sm text-gray-500">Allow multiple price tiers with individual prices and stock</p>
                </div>
              </div>
              {formData.hasPriceVariants && (
                <Badge variant="secondary" className="bg-purple-100 text-purple-700 font-semibold">
                  <IndianRupee className="mr-1 h-3 w-3" />
                  {formData.priceVariants.length} {formData.priceVariants.length === 1 ? 'Variant' : 'Variants'}
                </Badge>
              )}
            </div>

            {formData.hasPriceVariants && (
              <div className="space-y-6 rounded-lg border border-purple-200 bg-white p-6">
                {/* Add New Variant */}
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">Add New Variant</h4>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-5">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-700">Label *</Label>
                      <Input
                        placeholder="e.g. Standard, Deluxe"
                        value={newPriceVariant.label}
                        onChange={(e) => handlePriceVariantChange('label', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-700">Detail / Includes</Label>
                      <Input
                        placeholder="e.g. 6 Orchids, 8 Orchids"
                        value={newPriceVariant.detail || ''}
                        onChange={(e) => handlePriceVariantChange('detail', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-700">Price (₹) *</Label>
                      <Input
                        type="number"
                        placeholder="Enter regular price"
                        value={newPriceVariant.price || ''}
                        onChange={(e) => handlePriceVariantChange('price', Number(e.target.value))}
                        min="0"
                        step="0.01"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-700">Direct Discount (₹)</Label>
                      <Input
                        type="number"
                        placeholder="Optional discount price"
                        value={newPriceVariant.discountPrice !== undefined ? newPriceVariant.discountPrice : ''}
                        onChange={(e) => handlePriceVariantChange('discountPrice', e.target.value === '' ? undefined as any : Number(e.target.value))}
                        min="0"
                        step="0.01"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-700">Stock</Label>
                      <Input
                        type="number"
                        placeholder="Enter stock"
                        value={newPriceVariant.stock}
                        onChange={(e) => handlePriceVariantChange('stock', Number(e.target.value))}
                        min="0"
                      />
                    </div>
                  </div>
                  <Button 
                    type="button" 
                    onClick={addPriceVariant}
                    className="w-full bg-purple-600 hover:bg-purple-700"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add Variant
                  </Button>
                </div>

                {/* Existing Variants with Editing Capability */}
                {formData.priceVariants.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                        <span>Current Variants</span>
                        <Badge variant="outline" className="text-xs bg-slate-50 text-slate-600">
                          {formData.priceVariants.length}
                        </Badge>
                      </h4>
                      <span className="text-xs text-gray-500">Click Edit to modify variant labels, details, prices, or stock</span>
                    </div>

                    <div className="space-y-3">
                      {formData.priceVariants.map((variant, index) => (
                        <div key={index}>
                          {editingVariantIndex === index ? (
                            <div className="rounded-xl border-2 border-purple-400 bg-purple-50/50 dark:bg-purple-950/30 p-4 shadow-sm space-y-3">
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-bold uppercase tracking-wider text-purple-800 dark:text-purple-300 flex items-center gap-1.5">
                                  <Pencil className="h-3.5 w-3.5" /> Editing Variant #{index + 1}
                                </span>
                                <Badge variant="outline" className="text-[10px] bg-purple-100 text-purple-800 border-purple-300 font-bold">
                                  Editing
                                </Badge>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
                                <div className="space-y-1">
                                  <Label className="text-xs font-semibold text-slate-700">Variant Label *</Label>
                                  <Input
                                    value={editingVariantData.label}
                                    onChange={(e) => setEditingVariantData(prev => ({ ...prev, label: e.target.value }))}
                                    placeholder="e.g. Standard, Deluxe"
                                    className="h-9 text-sm bg-white"
                                  />
                                </div>

                                <div className="space-y-1">
                                  <Label className="text-xs font-semibold text-slate-700">Detail / Includes</Label>
                                  <Input
                                    value={editingVariantData.detail || ''}
                                    onChange={(e) => setEditingVariantData(prev => ({ ...prev, detail: e.target.value }))}
                                    placeholder="e.g. 6 Orchids, 8 Orchids"
                                    className="h-9 text-sm bg-white"
                                  />
                                </div>

                                <div className="space-y-1">
                                  <Label className="text-xs font-semibold text-slate-700">Price (₹) *</Label>
                                  <Input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={editingVariantData.price || ''}
                                    onChange={(e) => setEditingVariantData(prev => ({ ...prev, price: Number(e.target.value) }))}
                                    placeholder="Regular price"
                                    className="h-9 text-sm bg-white"
                                  />
                                </div>

                                <div className="space-y-1">
                                  <Label className="text-xs font-semibold text-slate-700">Direct Discount (₹)</Label>
                                  <Input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={editingVariantData.discountPrice !== undefined && editingVariantData.discountPrice !== null ? editingVariantData.discountPrice : ''}
                                    onChange={(e) => setEditingVariantData(prev => ({
                                      ...prev,
                                      discountPrice: e.target.value === '' ? undefined : Number(e.target.value)
                                    }))}
                                    placeholder="Optional pays price"
                                    className="h-9 text-sm bg-white"
                                  />
                                </div>

                                <div className="space-y-1">
                                  <Label className="text-xs font-semibold text-slate-700">Stock</Label>
                                  <Input
                                    type="number"
                                    min="0"
                                    value={editingVariantData.stock}
                                    onChange={(e) => setEditingVariantData(prev => ({ ...prev, stock: Number(e.target.value) }))}
                                    placeholder="Available stock"
                                    className="h-9 text-sm bg-white"
                                  />
                                </div>
                              </div>

                              <div className="flex items-center justify-end gap-2 pt-2 border-t border-purple-200">
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={handleCancelEditVariant}
                                  className="h-8 text-xs text-slate-600 hover:bg-slate-200/60"
                                >
                                  <X className="h-3.5 w-3.5 mr-1" /> Cancel
                                </Button>
                                <Button
                                  type="button"
                                  size="sm"
                                  onClick={() => handleSaveEditVariant(index)}
                                  className="h-8 text-xs bg-purple-600 hover:bg-purple-700 text-white font-semibold shadow-xs"
                                >
                                  <Check className="h-3.5 w-3.5 mr-1" /> Save Changes
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-4 hover:border-gray-300 transition-colors">
                              <div className="flex-1 space-y-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-semibold text-gray-900">{variant.label}</span>
                                  {(variant.detail || variant.description) && (
                                    <Badge variant="secondary" className="bg-pink-100 text-pink-700 border-pink-200 text-xs font-semibold">
                                      🌸 {variant.detail || variant.description}
                                    </Badge>
                                  )}
                                  <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200 font-bold">
                                    ₹{variant.price}
                                  </Badge>
                                  {variant.discountPrice !== undefined && variant.discountPrice !== null && Number(variant.discountPrice) < Number(variant.price) && (
                                    <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-300 font-semibold">
                                      Pays: ₹{variant.discountPrice}
                                    </Badge>
                                  )}
                                </div>
                                <div className="text-xs text-gray-500">
                                  Stock: <strong className="text-gray-700">{variant.stock}</strong> units
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5">
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleStartEditVariant(index)}
                                  className="h-8 px-2.5 text-xs text-slate-700 hover:text-purple-700 hover:bg-purple-100 rounded-lg flex items-center gap-1"
                                  title="Edit this variant"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                  <span>Edit</span>
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => removePriceVariant(index)}
                                  className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg"
                                  title="Delete variant"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Price Variants Error Display */}
                {errors.priceVariants && (
                  <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-600 flex items-center gap-2">
                      <AlertCircle className="h-4 w-4" />
                      {errors.priceVariants}
                    </p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Categories & Features */}
        <Card className="rounded-2xl border border-slate-200/60 dark:border-slate-800 bg-[#edf1f7] dark:bg-slate-900 shadow-[6px_6px_14px_rgba(163,177,198,0.25),-6px_-6px_14px_rgba(255,255,255,0.7)] dark:shadow-[6px_6px_14px_rgba(0,0,0,0.4),-6px_-6px_14px_rgba(30,41,59,0.3)] overflow-hidden">
          <CardHeader className="bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800/80 py-4 px-6">
            <CardTitle className="flex items-center gap-3 text-slate-900 dark:text-slate-100 text-lg font-bold">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                <FolderTree className="h-4.5 w-4.5" />
              </div>
              Categories & Features
            </CardTitle>
            <CardDescription className="text-xs text-slate-500 dark:text-slate-400">Select primary category, subcategories, additional categories, and product flags.</CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-6">

            {/* Primary Category */}
            <div className="space-y-2">
              <Label htmlFor="category">Primary Category *</Label>
              <Select
                value={formData.category}
                onValueChange={handleCategoryChange}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select primary category" />
                </SelectTrigger>
                <SelectContent disablePortal>
                  {(() => {
                    const dynamicCats = dbCategories.filter(c => !c.parentId);
                    const combined = [...dynamicCats];
                    PRIMARY_CATEGORIES.forEach(pCat => {
                      if (!combined.some(c => c.slug === pCat.value)) {
                        combined.push({
                          _id: pCat.value,
                          id: pCat.value,
                          name: pCat.label,
                          slug: pCat.value,
                          status: 'active',
                          parentId: null
                        } as any);
                      }
                    });
                    if (formData.category && !combined.some(c => c.slug === formData.category)) {
                      const matched = dbCategories.find(c => c.slug === formData.category);
                      if (matched) {
                        combined.push(matched);
                      } else {
                        combined.push({
                          _id: formData.category,
                          id: formData.category,
                          name: formData.category.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
                          slug: formData.category,
                          status: 'active',
                          parentId: null
                        } as any);
                      }
                    }
                    return combined.map((category) => (
                      <SelectItem key={category.slug} value={category.slug}>
                        {category.name}
                      </SelectItem>
                    ));
                  })()}
                </SelectContent>
              </Select>
              {errors.category && (
                <p className="text-sm text-red-500">{errors.category}</p>
              )}
            </div>

            {/* Subcategory */}
            {formData.category && getSubcategories(formData.category).length > 0 && (
              <div className="space-y-2">
                <Label htmlFor="subcategory">Subcategory *</Label>
                <Select
                  value={formData.subcategory}
                  onValueChange={handleSubcategoryChange}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select subcategory" />
                  </SelectTrigger>
                  <SelectContent disablePortal>
                    {(() => {
                      const subs = getSubcategories(formData.category);
                      if (formData.subcategory && !subs.some(s => s.slug === formData.subcategory)) {
                        const matched = dbCategories.find(c => c.slug === formData.subcategory);
                        if (matched) {
                          subs.push(matched);
                        } else {
                          subs.push({
                            _id: formData.subcategory,
                            id: formData.subcategory,
                            name: formData.subcategory.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
                            slug: formData.subcategory,
                            status: 'active',
                            parentId: null
                          } as any);
                        }
                      }
                      return subs.map((subcategory) => (
                        <SelectItem key={subcategory.slug} value={subcategory.slug}>
                          {subcategory.name}
                        </SelectItem>
                      ));
                    })()}
                  </SelectContent>
                </Select>
                {errors.subcategory && (
                  <p className="text-sm text-red-500">{errors.subcategory}</p>
                )}
              </div>
            )}

            {/* Combo Subcategory Dropdown */}
            {formData.category === 'combos' && (
              <div className="space-y-2">
                <Label htmlFor="comboSubcategory">Combo Subcategory *</Label>
                <Select
                  value={formData.comboSubcategory}
                  onValueChange={handleComboSubcategoryChange}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select combo subcategory" />
                  </SelectTrigger>
                  <SelectContent disablePortal>
                    {COMBO_SUBCATEGORIES.map((subcategory) => (
                      <SelectItem key={subcategory.value} value={subcategory.value}>
                        {subcategory.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Additional Categories */}
            <div className="space-y-4">
              <Label>Additional Categories</Label>
              <div className="space-y-3">
                {/* Current Categories */}
                {formData.categories && formData.categories.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {formData.categories.filter((category) => normalizeCategoryKey(category) !== normalizeCategoryKey(formData.subcategory)).map((category, index) => {
                      const dbCat = dbCategories.find(c => c.slug === category);
                      return (
                        <Badge
                          key={index}
                          variant="secondary"
                          className="flex items-center gap-1 px-3 py-1"
                        >
                          {dbCat ? dbCat.name : category}
                          <X
                            className="h-3 w-3 cursor-pointer hover:text-red-500"
                            onClick={() => handleRemoveCategory(category)}
                          />
                        </Badge>
                      );
                    })}
                  </div>
                )}

                {/* Add Category */}
                <div className="flex gap-2">
                  <Select
                    onValueChange={handleAddCategory}
                    value=""
                  >
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Add additional category" />
                    </SelectTrigger>
                    <SelectContent disablePortal>
                      {getAvailableCategories().map((category) => (
                        <SelectItem key={category.value} value={category.value}>
                          {category.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <p className="text-sm text-muted-foreground">
                  Add optional category tags beyond the main subcategory
                </p>
              </div>
            </div>

            {!isEditMode && (
              <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg relative z-50">
                <p className="text-sm text-blue-800">
                  <span className="font-medium">ℹ️ Note:</span> New products are hidden by default. 
                  Turn off "Hide Product from Public View" when you're ready to make this product visible to customers.
                </p>
              </div>
            )}
            <div className="space-y-4 relative z-50">
              <ProductFeaturesToggle
                isNewArrival={Boolean(formData.isNewArrival)}
                isFeatured={Boolean(formData.isFeatured)}
                hidden={Boolean(formData.hidden)}
                sameDay={formData.sameDay !== false}
                onNewArrivalChange={handleNewArrivalChange}
                onFeaturedChange={handleFeaturedChange}
                onHiddenChange={handleHiddenChange}
                onSameDayChange={handleSameDayChange}
              />
            </div>
          </CardContent>
        </Card>

        {/* 🎉 Occasions Assignment */}
        <Card className="rounded-2xl border border-amber-200/80 dark:border-amber-900/40 bg-gradient-to-br from-amber-50/40 via-white to-white dark:from-slate-900 dark:to-slate-900 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-amber-100/50 to-orange-100/30 dark:from-amber-950/30 dark:to-orange-950/20 border-b border-amber-200/60 dark:border-amber-900/30 py-4 px-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-3 text-amber-900 dark:text-amber-300 text-lg font-bold">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500 text-white shadow-sm">
                  <Gift className="h-4.5 w-4.5" />
                </div>
                Occasions Gifting Tags
                <Badge
                  variant="secondary"
                  className="bg-amber-100 text-amber-900 border border-amber-300/70 text-xs font-bold"
                >
                  {(formData.occasionIds || []).length} selected
                </Badge>
              </CardTitle>
              {(formData.occasionIds || []).length > 0 && (
                <button
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, occasionIds: [] }))}
                  className="text-xs font-semibold text-amber-800 hover:text-rose-600 transition-colors"
                >
                  Clear all
                </button>
              )}
            </div>
            <CardDescription className="text-xs text-amber-700/80 dark:text-amber-400/80">
              Synced directly with each live Occasion campaign page and its product count. Click any occasion below to add or remove this product.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="space-y-3">
              {/* Interactive Toggle Grid of All DB Occasions with Live Product Counts */}
              {dbOccasions.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {dbOccasions.map((occ) => {
                    const occId = String(occ._id || (occ as any).id || '');
                    const isSelected = (formData.occasionIds || []).includes(occId);
                    const liveCount = typeof occ.productCount === 'number' ? occ.productCount : null;
                    return (
                      <button
                        key={occId || occ.slug}
                        type="button"
                        onClick={() => handleToggleOccasion(occId)}
                        className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                          isSelected
                            ? 'border-amber-600 bg-amber-600 text-white shadow-xs'
                            : 'border-amber-200/90 bg-white text-slate-700 hover:border-amber-400 hover:bg-amber-50/70'
                        }`}
                      >
                        <span
                          className={`inline-flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold ${
                            isSelected ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {isSelected ? '✓' : '+'}
                        </span>
                        <span>{occ.name}</span>
                        {liveCount !== null && (
                          <span
                            className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                              isSelected
                                ? 'bg-white/20 text-white'
                                : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            {liveCount}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">Loading occasions...</p>
              )}

              <p className="text-xs text-muted-foreground">
                Changes save directly to PostgreSQL and immediately update both the storefront Occasion pages and the live product count for every occasion.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Specialized Domain Product Forms (Cakes, Plants, Chocolates, Hampers) */}
        {!isBouquetProduct && ((
          formData.category === 'cakes' ||
          formData.category === 'cake' ||
          formData.catalogType === 'cake' ||
          formData.subcategory?.toLowerCase().includes('cake') ||
          formData.categories?.some(c => String(c).toLowerCase().includes('cake')) ||
          (formData.title?.toLowerCase().includes('cake') && !formData.title?.toLowerCase().includes('bouquet')) ||
          (Array.isArray(formData.comboAttributes?.comboProducts) && formData.comboAttributes.comboProducts.some((p: any) =>
            p.type === 'cake' || p.catalogType === 'cake' || String(p.name || '').toLowerCase().includes('cake')
          )) ||
          forceShowCakeSection
        ) ? (
          <CakeFormSection formData={formData} setFormData={setFormData} />
        ) : (
          <div className="flex items-center justify-between p-3.5 rounded-xl border border-dashed border-amber-300 bg-amber-50/50 text-xs">
            <span className="text-amber-900 font-medium flex items-center gap-2">
              <span className="text-base">🎂</span>
              Does this product include Cake specifications or weight variants (0.5 Kg, 1 Kg)?
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setForceShowCakeSection(true)}
              className="h-7 text-xs font-bold text-amber-800 border-amber-300 hover:bg-amber-100 bg-white"
            >
              <Plus className="w-3.5 h-3.5 mr-1" /> Add Cake Weight Variants
            </Button>
          </div>
        ))}

        {(formData.category === 'plants' || formData.category === 'plant' || formData.subcategory?.toLowerCase().includes('plant') || formData.catalogType === 'plant') && (
          <PlantFormSection formData={formData} setFormData={setFormData} />
        )}

        {(formData.category === 'chocolate' || formData.category === 'chocolates' || formData.subcategory?.toLowerCase().includes('chocolate') || formData.catalogType === 'chocolate') && (
          <ChocolateFormSection formData={formData} setFormData={setFormData} />
        )}

        {(formData.category === 'baskets' || formData.category === 'hampers' || formData.category === 'combos' || formData.category.includes('combo') || formData.subcategory?.toLowerCase().includes('hamper') || formData.subcategory?.toLowerCase().includes('combo') || formData.catalogType === 'hamper' || formData.catalogType === 'combo') && (
          <HamperFormSection formData={formData} setFormData={setFormData} />
        )}

        {/* ❤️ Valentine's Settings */}
        <Card className={`transition-all duration-300 border-2 ${formData.isValentineProduct ? 'border-pink-200 bg-gradient-to-br from-pink-50/50 to-rose-50/50 shadow-md shadow-pink-100/55' : 'border-gray-200'}`}>
          <CardHeader className="cursor-pointer select-none" onClick={() => setIsValentineSectionOpen(!isValentineSectionOpen)}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${formData.isValentineProduct ? 'bg-pink-100 text-pink-600' : 'bg-gray-100 text-gray-500'}`}>
                  <Heart className={`h-5 w-5 ${formData.isValentineProduct ? 'fill-pink-500 stroke-pink-600 animate-pulse' : ''}`} />
                </div>
                <div>
                  <CardTitle className={`flex items-center gap-2 ${formData.isValentineProduct ? 'text-pink-800' : ''}`}>
                    ❤️ Valentine's Settings
                  </CardTitle>
                  <CardDescription className={formData.isValentineProduct ? 'text-pink-600' : ''}>
                    Configure Valentine's collections, visibility, date-wise pricing, inventory, and banner promotion
                  </CardDescription>
                </div>
              </div>
              <div className="text-muted-foreground">
                {isValentineSectionOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
              </div>
            </div>
          </CardHeader>
          
          {isValentineSectionOpen && (
            <CardContent className="space-y-6">
              {/* Enable Valentine's Product Toggle */}
              <div className={`flex items-center justify-between rounded-lg border p-4 transition-colors ${formData.isValentineProduct ? 'border-pink-200 bg-white shadow-sm' : 'border-gray-200 bg-gray-50'}`}>
                <div className="space-y-1">
                  <Label htmlFor="isValentineProductToggle" className="text-base font-semibold">Enable for Valentine's Collection</Label>
                  <p className="text-sm text-muted-foreground">Activate this product in the Valentine's campaign ecosystem</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-medium ${formData.isValentineProduct ? 'text-pink-600' : 'text-muted-foreground'}`}>
                    {formData.isValentineProduct ? 'ON' : 'OFF'}
                  </span>
                  <Switch
                    id="isValentineProductToggle"
                    type="button"
                    checked={formData.isValentineProduct}
                    onCheckedChange={(checked) => {
                      setFormData(prev => ({
                        ...prev,
                        isValentineProduct: checked,
                        productType: checked ? 'valentine' : 'regular'
                      }));
                      // Reset errors for Valentine settings if toggled OFF
                      if (!checked) {
                        setErrors(prev => {
                          const newErrors = { ...prev };
                          delete newErrors.valentineCategories;
                          delete newErrors.availableDates;
                          delete newErrors.showInValentineShop;
                          return newErrors;
                        });
                      }
                    }}
                    className="data-[state=checked]:bg-pink-600"
                  />
                </div>
              </div>

              {formData.isValentineProduct && (
                <div className="space-y-6 pt-4 border-t border-pink-100">
                  {/* 2. Valentine's Shop Visibility */}
                  <div className="flex items-center justify-between rounded-lg border border-pink-200 bg-white p-4">
                    <div className="space-y-1">
                      <Label htmlFor="showInValentineShop" className="text-base font-medium">Show in Valentine's Shop</Label>
                      <p className="text-sm text-muted-foreground">Automatically display this product on /valentine-shop</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-medium ${formData.showInValentineShop ? 'text-pink-600 font-bold' : 'text-muted-foreground'}`}>
                        {formData.showInValentineShop ? 'ON' : 'OFF'}
                      </span>
                      <Switch
                        id="showInValentineShop"
                        type="button"
                        checked={formData.showInValentineShop}
                        onCheckedChange={(checked) => setFormData(prev => ({ ...prev, showInValentineShop: checked }))}
                        className="data-[state=checked]:bg-pink-600"
                      />
                    </div>
                  </div>

                  {/* 3. Valentine's Collection Assignment */}
                  <div className="space-y-3">
                    <Label className="text-sm font-semibold text-gray-900">Assign Valentine's Categories *</Label>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 bg-white p-4 rounded-lg border border-pink-200">
                      {VALENTINE_CATEGORIES.map((category) => {
                        const isChecked = (formData.valentineCategories || []).includes(category);
                        return (
                          <div key={category} className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              id={`val-cat-${category}`}
                              checked={isChecked}
                              onChange={() => {
                                setFormData(prev => {
                                  const list = prev.valentineCategories || [];
                                  const updated = list.includes(category)
                                    ? list.filter(c => c !== category)
                                    : [...list, category];
                                  return { ...prev, valentineCategories: updated };
                                });
                              }}
                              className="h-4 w-4 rounded border-gray-300 text-pink-600 focus:ring-pink-500"
                            />
                            <Label htmlFor={`val-cat-${category}`} className="text-sm text-gray-700 cursor-pointer">
                              {category}
                            </Label>
                          </div>
                        );
                      })}
                    </div>
                    {errors.valentineCategories && (
                      <p className="text-sm text-red-500 font-medium">{errors.valentineCategories}</p>
                    )}
                  </div>

                  {/* 4. Valentine's Landing Page Placement */}
                  <div className="space-y-3">
                    <Label className="text-sm font-semibold text-gray-900">Display In Valentine's Sections</Label>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 bg-white p-4 rounded-lg border border-pink-200">
                      {VALENTINE_SECTIONS.map((section) => {
                        const isChecked = (formData.valentineSections || []).includes(section.value);
                        return (
                          <div key={section.value} className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              id={`val-sec-${section.value}`}
                              checked={isChecked}
                              onChange={() => {
                                setFormData(prev => {
                                  const list = prev.valentineSections || [];
                                  const updated = list.includes(section.value)
                                    ? list.filter(s => s !== section.value)
                                    : [...list, section.value];
                                  return { ...prev, valentineSections: updated };
                                });
                              }}
                              className="h-4 w-4 rounded border-gray-300 text-pink-600 focus:ring-pink-500"
                            />
                            <Label htmlFor={`val-sec-${section.value}`} className="text-sm text-gray-700 cursor-pointer">
                              {section.label}
                            </Label>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* 5. Valentine's Date Assignment */}
                  <div className="space-y-3">
                    <Label className="text-sm font-semibold text-gray-900">Available For Dates *</Label>
                    <p className="text-xs text-muted-foreground">Only selected dates will be available during checkout for this product</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 bg-white p-4 rounded-lg border border-pink-200">
                      {VALENTINE_DATES.map((dateObj) => {
                        const isChecked = (formData.availableDates || []).includes(dateObj.value);
                        return (
                          <div key={dateObj.value} className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              id={`val-date-${dateObj.value}`}
                              checked={isChecked}
                              onChange={() => {
                                setFormData(prev => {
                                  const list = prev.availableDates || [];
                                  const updated = list.includes(dateObj.value)
                                    ? list.filter(d => d !== dateObj.value)
                                    : [...list, dateObj.value];
                                  return { ...prev, availableDates: updated };
                                });
                              }}
                              className="h-4 w-4 rounded border-gray-300 text-pink-600 focus:ring-pink-500"
                            />
                            <Label htmlFor={`val-date-${dateObj.value}`} className="text-sm text-gray-700 cursor-pointer">
                              {dateObj.label}
                            </Label>
                          </div>
                        );
                      })}
                    </div>
                    {errors.availableDates && (
                      <p className="text-sm text-red-500 font-medium">{errors.availableDates}</p>
                    )}
                  </div>

                  {/* 6. Valentine's Product Badge System */}
                  <div className="space-y-2">
                    <Label htmlFor="valentineBadge" className="text-sm font-semibold text-gray-900">Valentine Badge</Label>
                    <Select
                      value={formData.valentineBadge || 'none'}
                      onValueChange={(val) => setFormData(prev => ({ ...prev, valentineBadge: val === 'none' ? '' : val }))}
                    >
                      <SelectTrigger className="w-full md:max-w-md bg-white border-pink-200">
                        <SelectValue placeholder="Select Valentine Badge" />
                      </SelectTrigger>
                      <SelectContent disablePortal>
                        <SelectItem value="none">None</SelectItem>
                        {VALENTINE_BADGES.map((badge) => (
                          <SelectItem key={badge} value={badge}>
                            {badge}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* 7. Valentine's Banner Product Toggle */}
                  <div className="flex items-center justify-between rounded-lg border border-pink-200 bg-white p-4">
                    <div className="space-y-1">
                      <Label htmlFor="featureInValentineHero" className="text-base font-medium">Feature In Valentine's Hero Banner</Label>
                      <p className="text-sm text-muted-foreground">Make this product available for selection in Valentine's Hero Banners</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-medium ${formData.featureInValentineHero ? 'text-pink-600 font-bold' : 'text-muted-foreground'}`}>
                        {formData.featureInValentineHero ? 'ON' : 'OFF'}
                      </span>
                      <Switch
                        id="featureInValentineHero"
                        type="button"
                        checked={formData.featureInValentineHero}
                        onCheckedChange={(checked) => setFormData(prev => ({ ...prev, featureInValentineHero: checked }))}
                        className="data-[state=checked]:bg-pink-600"
                      />
                    </div>
                  </div>

                  {/* 8. Valentine's Pricing Controls */}
                  <div className="space-y-4 rounded-lg border border-pink-200 bg-white p-4">
                    <div className="flex items-center justify-between border-b border-pink-100 pb-3">
                      <div className="space-y-1">
                        <Label htmlFor="enableValentinePricing" className="text-base font-medium">Enable Valentine's Pricing</Label>
                        <p className="text-sm text-muted-foreground">Define different prices based on the delivery date</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-sm font-medium ${formData.enableValentinePricing ? 'text-pink-600 font-bold' : 'text-muted-foreground'}`}>
                          {formData.enableValentinePricing ? 'ON' : 'OFF'}
                        </span>
                        <Switch
                          id="enableValentinePricing"
                          type="button"
                          checked={formData.enableValentinePricing}
                          onCheckedChange={(checked) => setFormData(prev => ({ ...prev, enableValentinePricing: checked }))}
                          className="data-[state=checked]:bg-pink-600"
                        />
                      </div>
                    </div>

                    {formData.enableValentinePricing && (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
                        {VALENTINE_DATES.map((dateObj) => {
                          const currentVal = formData.dateWisePricing?.[dateObj.value] ?? '';
                          return (
                            <div key={dateObj.value} className="space-y-2">
                              <Label className="text-xs font-semibold text-gray-700">{dateObj.label.split(' – ')[1]} Price (₹)</Label>
                              <Input
                                type="number"
                                placeholder={`Price for ${dateObj.label.split(' – ')[0]}`}
                                value={currentVal}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setFormData(prev => ({
                                    ...prev,
                                    dateWisePricing: {
                                      ...(prev.dateWisePricing || {}),
                                      [dateObj.value]: val === '' ? 0 : parseFloat(val)
                                    }
                                  }));
                                }}
                                className="border-pink-200 focus:border-pink-500 focus:ring-pink-500"
                              />
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* 9. Valentine's Inventory Controls */}
                  <div className="space-y-4 rounded-lg border border-pink-200 bg-white p-4">
                    <div>
                      <Label className="text-base font-semibold text-gray-900">Valentine Inventory</Label>
                      <p className="text-sm text-muted-foreground">Manage date-wise stock limits. Product shows "Sold Out For Selected Date" when stock is zero.</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
                      {VALENTINE_DATES.map((dateObj) => {
                        const currentVal = formData.dateWiseStock?.[dateObj.value] ?? '';
                        return (
                          <div key={dateObj.value} className="space-y-2">
                            <Label className="text-xs font-semibold text-gray-700">{dateObj.label.split(' – ')[1]} Stock</Label>
                            <Input
                              type="number"
                              placeholder={`Stock for ${dateObj.label.split(' – ')[0]}`}
                              value={currentVal}
                              onChange={(e) => {
                                const val = e.target.value;
                                setFormData(prev => ({
                                  ...prev,
                                  dateWiseStock: {
                                    ...(prev.dateWiseStock || {}),
                                    [dateObj.value]: val === '' ? 0 : parseInt(val, 10)
                                  }
                                }));
                              }}
                              className="border-pink-200 focus:border-pink-500 focus:ring-pink-500"
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* 10. Valentine's SEO Controls */}
                  <div className="space-y-4 rounded-lg border border-pink-200 bg-white p-4">
                    <div>
                      <Label className="text-base font-semibold text-gray-900">Valentine's SEO Controls</Label>
                      <p className="text-sm text-muted-foreground">Customize meta data and URL route for campaign SEO purposes (/valentine-product/product-name)</p>
                    </div>
                    <div className="space-y-3 pt-2">
                      <div className="space-y-2">
                        <Label htmlFor="valentineSeoTitle">Valentine SEO Title</Label>
                        <Input
                          id="valentineSeoTitle"
                          placeholder="e.g. Premium White Roses - Valentine Specials"
                          value={formData.valentineSeoTitle || ''}
                          onChange={(e) => setFormData(prev => ({ ...prev, valentineSeoTitle: e.target.value }))}
                          className="border-pink-200"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="valentineSeoDescription">Valentine SEO Description</Label>
                        <Textarea
                          id="valentineSeoDescription"
                          placeholder="Detailed SEO description highlighting Valentine's Day features, pricing and delivery details..."
                          value={formData.valentineSeoDescription || ''}
                          onChange={(e) => setFormData(prev => ({ ...prev, valentineSeoDescription: e.target.value }))}
                          rows={3}
                          className="border-pink-200"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="valentineSlug">Valentine Product URL Slug</Label>
                        <Input
                          id="valentineSlug"
                          placeholder="e.g. pure-elegance-white-rose-valentine"
                          value={formData.valentineSlug || ''}
                          onChange={(e) => setFormData(prev => ({ ...prev, valentineSlug: e.target.value }))}
                          className="border-pink-200"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          )}
        </Card>

        {/* 🎉 Seasonal Campaign Settings */}
        <Card className={`transition-all duration-300 border-2 ${formData.seasonalCampaigns && formData.seasonalCampaigns.length > 0 ? 'border-purple-200 bg-gradient-to-br from-purple-50/50 to-indigo-50/50 shadow-md shadow-purple-100/55' : 'border-gray-200'}`}>
          <CardHeader className="cursor-pointer select-none" onClick={() => setIsSeasonalSectionOpen(!isSeasonalSectionOpen)}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${formData.seasonalCampaigns && formData.seasonalCampaigns.length > 0 ? 'bg-purple-100 text-purple-600' : 'bg-gray-100 text-gray-500'}`}>
                  <Gift className={`h-5 w-5 ${formData.seasonalCampaigns && formData.seasonalCampaigns.length > 0 ? 'text-purple-600 animate-bounce' : ''}`} />
                </div>
                <div>
                  <CardTitle className={`flex items-center gap-2 ${formData.seasonalCampaigns && formData.seasonalCampaigns.length > 0 ? 'text-purple-800' : ''}`}>
                    🎉 Seasonal Campaigns
                  </CardTitle>
                  <CardDescription className={formData.seasonalCampaigns && formData.seasonalCampaigns.length > 0 ? 'text-purple-600' : ''}>
                    Assign this product to seasonal marketing campaigns (Mother's Day, Diwali, New Year, etc.)
                  </CardDescription>
                </div>
              </div>
              <div className="text-muted-foreground">
                {isSeasonalSectionOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
              </div>
            </div>
          </CardHeader>
          
          {isSeasonalSectionOpen && (
            <CardContent className="space-y-6">
              {!campaigns || campaigns.length === 0 ? (
                <div className="text-center py-6 text-muted-foreground bg-white rounded-lg border border-dashed border-gray-200">
                  No seasonal campaigns created yet. Build them in the <span className="font-semibold">Seasonal Campaigns Dashboard</span>.
                </div>
              ) : (
                <div className="space-y-6">
                  {campaigns.filter(c => c.slug !== 'valentine' && c.slug !== 'valentines-week').map((campaign) => {
                    const isAssigned = (formData.seasonalCampaigns || []).includes(campaign.slug);
                    const campaignSettings = formData.campaignSettings?.[campaign.slug] || { categories: [], badge: '' };
                    const assignedCategories = campaignSettings.categories || [];
                    const campaignBadge = campaignSettings.badge || '';

                    return (
                      <div key={campaign.slug} className={`rounded-xl border p-5 transition-all bg-white ${isAssigned ? 'border-purple-300 shadow-sm' : 'border-gray-200 opacity-80'}`}>
                        {/* Header & Toggle */}
                        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                          <div className="space-y-0.5">
                            <h4 className="text-base font-semibold text-gray-900 flex items-center gap-2">
                              {campaign.name}
                              {isAssigned && (
                                <Badge className="bg-purple-100 text-purple-700 hover:bg-purple-100 border border-purple-200 text-xs">
                                  Assigned
                                </Badge>
                              )}
                            </h4>
                            <p className="text-xs text-muted-foreground">
                              {campaign.enabled ? '🟢 Campaign Status: ON' : '🔴 Campaign Status: OFF'}
                            </p>
                          </div>
                          <Switch
                            id={`campaign-toggle-${campaign.slug}`}
                            type="button"
                            checked={isAssigned}
                            onCheckedChange={(checked) => {
                              setFormData(prev => {
                                const seasonalList = prev.seasonalCampaigns || [];
                                const updatedList = checked 
                                  ? [...seasonalList, campaign.slug] 
                                  : seasonalList.filter(slug => slug !== campaign.slug);
                                
                                const settingsMap = { ...(prev.campaignSettings || {}) };
                                if (checked) {
                                  settingsMap[campaign.slug] = {
                                    categories: [],
                                    badge: ''
                                  };
                                } else {
                                  delete settingsMap[campaign.slug];
                                }

                                return {
                                  ...prev,
                                  seasonalCampaigns: updatedList,
                                  campaignSettings: settingsMap
                                };
                              });
                            }}
                            className="data-[state=checked]:bg-purple-600"
                          />
                        </div>

                        {/* Settings if toggled on */}
                        {isAssigned && (
                          <div className="pt-4 space-y-4">
                            {/* Campaign Category Assignment */}
                            <div className="space-y-2">
                              <Label className="text-sm font-semibold text-gray-900">
                                Assigned Campaign Categories ({assignedCategories.length})
                              </Label>
                              {(!campaign.categories || campaign.categories.length === 0) ? (
                                <p className="text-xs text-muted-foreground bg-gray-50 p-3 rounded-lg border border-dashed">
                                  No specific categories configured for this campaign.
                                </p>
                              ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 bg-gray-50/50 p-3 rounded-lg border border-gray-200">
                                  {campaign.categories.map((cat) => {
                                    const isCatChecked = assignedCategories.includes(cat.slug);
                                    return (
                                      <div key={cat.slug} className="flex items-center space-x-2">
                                        <input
                                          type="checkbox"
                                          id={`camp-${campaign.slug}-cat-${cat.slug}`}
                                          checked={isCatChecked}
                                          onChange={() => {
                                            setFormData(prev => {
                                              const settingsMap = { ...(prev.campaignSettings || {}) };
                                              const currentSettings = settingsMap[campaign.slug] || { categories: [], badge: '' };
                                              const list = currentSettings.categories || [];
                                              const updatedCats = list.includes(cat.slug)
                                                ? list.filter(s => s !== cat.slug)
                                                : [...list, cat.slug];
                                              
                                              settingsMap[campaign.slug] = {
                                                ...currentSettings,
                                                categories: updatedCats
                                              };
                                              return { ...prev, campaignSettings: settingsMap };
                                            });
                                          }}
                                          className="h-4 w-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                                        />
                                        <Label 
                                          htmlFor={`camp-${campaign.slug}-cat-${cat.slug}`} 
                                          className="text-xs text-gray-700 cursor-pointer font-medium"
                                        >
                                          {cat.name}
                                        </Label>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>

                            {/* Campaign Badge Input */}
                            <div className="space-y-2">
                              <Label htmlFor={`camp-badge-${campaign.slug}`} className="text-sm font-semibold text-gray-900">
                                Custom Campaign Badge
                              </Label>
                              <Input
                                id={`camp-badge-${campaign.slug}`}
                                placeholder="e.g. Best Seller, Festival Offer, Special Gift"
                                value={campaignBadge}
                                onChange={(e) => {
                                  const badgeVal = e.target.value;
                                  setFormData(prev => {
                                    const settingsMap = { ...(prev.campaignSettings || {}) };
                                    const currentSettings = settingsMap[campaign.slug] || { categories: [], badge: '' };
                                    
                                    settingsMap[campaign.slug] = {
                                      ...currentSettings,
                                      badge: badgeVal
                                    };
                                    return { ...prev, campaignSettings: settingsMap };
                                  });
                                }}
                                className="border-gray-200 focus:border-purple-500 focus:ring-purple-500"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          )}
        </Card>

        {/* Product Images */}
        <Card className="rounded-2xl border border-blue-200/80 dark:border-blue-900/40 bg-white dark:bg-slate-900 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
          <CardHeader className="bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800/80 py-4 px-6">
            <CardTitle className="flex items-center gap-3 text-slate-900 dark:text-slate-100 text-lg font-bold">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
                <ImageIcon className="h-4.5 w-4.5" />
              </div>
              Product Images & Gallery
            </CardTitle>
            <CardDescription className="text-xs text-slate-500 dark:text-slate-400">Upload high-resolution product photos (Max 5MB each)</CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-4">

            {formData.images.map((image, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Label
                    htmlFor={`image-upload-${index}`}
                    className="flex flex-1 items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 cursor-pointer"
                  >
                    <span className="flex items-center">
                      {image ? (
                        <>
                          <ImageIcon className="h-4 w-4 mr-2" />
                          {image.substring(image.lastIndexOf('/') + 1)}
                        </>
                      ) : (
                        <>
                          <Upload className="h-4 w-4 mr-2" />
                          Choose file...
                        </>
                      )}
                    </span>
                  </Label>
                  <input
                    id={`image-upload-${index}`}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileChange(e, index)}
                    className="hidden"
                    disabled={isUploading}
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeImageField(index)}
                    disabled={isUploading}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                {uploadProgress[index] > 0 && uploadProgress[index] < 100 && (
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div
                      className="bg-blue-600 h-2.5 rounded-full"
                      style={{ width: `${uploadProgress[index]}%` }}
                    ></div>
                  </div>
                )}
                {image && (
                  <div className="mt-2">
                    <img
                      src={getImageUrl(image)}
                      alt={`Preview ${index}`}
                      className="h-20 w-20 object-cover rounded-md"
                    />
                  </div>
                )}
              </div>
            ))}
            {errors.images && (
              <p className="text-sm text-red-500">{errors.images}</p>
            )}
            <Button
              type="button"
              variant="outline"
              onClick={addImageField}
              disabled={isUploading || formData.images.length >= 10}
            >
              Add Image (Max 10)
            </Button>
          </CardContent>
        </Card>

        {/* Product Videos */}
        <Card className="border border-slate-200/80 dark:border-slate-800/80 shadow-sm rounded-2xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Film className="h-5 w-5 text-bloom-pink-600" />
              <span>Product Videos</span>
            </CardTitle>
            <CardDescription>
              Add premium videos to showcase bouquet motion, 360° views, lighting effects, or presentation packaging.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            
            {/* Input Options (Upload OR URL) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 rounded-xl bg-slate-50/50 dark:bg-slate-900/30 border border-slate-100 dark:border-slate-800/50">
              
              {/* Option A: Direct Video File Upload */}
              <div className="space-y-3">
                <Label className="font-semibold text-xs text-slate-500 uppercase tracking-wider">Upload Video File</Label>
                <div className="flex flex-col gap-2">
                  <Label
                    htmlFor="video-file-upload"
                    className={cn(
                      "flex flex-col items-center justify-center border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-bloom-pink-400 dark:hover:border-bloom-pink-500 rounded-xl p-4 cursor-pointer bg-white dark:bg-slate-950 transition-all duration-300",
                      isUploadingVideo && "opacity-50 cursor-not-allowed"
                    )}
                  >
                    <Upload className="h-6 w-6 text-slate-400 mb-2" />
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {isUploadingVideo ? 'Uploading...' : 'Choose MP4, WebM, or MOV'}
                    </span>
                    <span className="text-[10px] text-slate-400 mt-1">Max file size: 50MB</span>
                  </Label>
                  <input
                    id="video-file-upload"
                    type="file"
                    accept="video/*"
                    onChange={handleVideoUpload}
                    className="hidden"
                    disabled={isUploadingVideo}
                  />
                  
                  {isUploadingVideo && (
                    <div className="space-y-1">
                      <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-bloom-pink-500 to-rose-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${videoUploadProgress}%` }}
                        ></div>
                      </div>
                      <p className="text-[10px] text-slate-500 text-right font-medium">{videoUploadProgress}% uploaded</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Option B: Embed Video URL */}
              <div className="space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <Label className="font-semibold text-xs text-slate-500 uppercase tracking-wider">Embed Video URL</Label>
                  <div className="relative">
                    <Input
                      placeholder="Paste YouTube, Vimeo, or Cloud URL (MP4)..."
                      value={videoUrlInput}
                      onChange={(e) => setVideoUrlInput(e.target.value)}
                      className="pl-8 rounded-lg"
                    />
                    <LinkIcon className="absolute left-2.5 top-3 h-4 w-4 text-slate-400" />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    <div>
                      <Label className="text-[10px] text-slate-400">Video Title (Optional)</Label>
                      <Input
                        placeholder="e.g. 360° Bouquet View"
                        value={videoTitleInput}
                        onChange={(e) => setVideoTitleInput(e.target.value)}
                        className="h-8 text-xs rounded-lg mt-0.5"
                      />
                    </div>
                    <div>
                      <Label className="text-[10px] text-slate-400">Duration (seconds)</Label>
                      <Input
                        type="number"
                        placeholder="e.g. 30"
                        value={videoDurationInput || ''}
                        onChange={(e) => setVideoDurationInput(parseInt(e.target.value, 10) || 0)}
                        className="h-8 text-xs rounded-lg mt-0.5"
                      />
                    </div>
                  </div>
                </div>

                <Button
                  type="button"
                  onClick={addVideoFromUrl}
                  className="w-full bg-slate-900 text-white dark:bg-white dark:text-slate-950 hover:bg-slate-800 rounded-lg text-xs py-2 font-medium"
                >
                  <Plus className="h-3.5 w-3.5 mr-1" /> Add Video URL
                </Button>
              </div>

            </div>

            {/* Video List & Sorting */}
            <div className="space-y-3">
              <Label className="font-bold text-sm text-slate-700 dark:text-slate-300">
                Videos Queue ({(formData.videos || []).length})
              </Label>
              
              {(formData.videos || []).length === 0 ? (
                <div className="text-center py-8 rounded-xl border border-slate-150 dark:border-slate-850 bg-slate-50/20 dark:bg-slate-900/10">
                  <Film className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm text-slate-400 dark:text-slate-400">No videos uploaded yet</p>
                  <p className="text-xs text-slate-450 mt-1">Upload a video file or paste an embed link to begin.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-[10px] text-slate-400 flex items-center gap-1 mb-2">
                    <Move className="h-3 w-3" />
                    <span>Drag and drop video items to change their display order. Featured video will render first.</span>
                  </p>
                  
                  {(formData.videos || []).map((video, index) => (
                    <div
                      key={index}
                      draggable
                      onDragStart={(e) => handleDragStart(e, index)}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(e, index)}
                      className={cn(
                        "flex items-center justify-between p-3 rounded-xl border transition-all duration-300 bg-white dark:bg-slate-950 cursor-grab active:cursor-grabbing",
                        video.isFeatured 
                          ? "border-bloom-pink-400 dark:border-bloom-pink-500 bg-pink-50/10 dark:bg-pink-950/5 shadow-sm"
                          : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                      )}
                    >
                      <div className="flex items-center space-x-3 flex-1 min-w-0">
                        {/* Drag Handle Icon */}
                        <div className="text-slate-400 hover:text-slate-600 cursor-grab pr-1">
                          <Move className="h-4 w-4" />
                        </div>
                        
                        {/* Thumbnail / Source Badge */}
                        <div className="relative h-12 w-16 bg-slate-100 dark:bg-slate-900 rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center">
                          {video.thumbnailUrl ? (
                            <img
                              src={video.thumbnailUrl}
                              alt={video.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Film className="h-5 w-5 text-slate-400" />
                          )}
                          <div className="absolute bottom-1 right-1 bg-black/75 px-1 py-0.5 rounded text-[8px] text-white font-mono">
                            {video.duration ? `${Math.floor(video.duration / 60)}:${String(video.duration % 60).padStart(2, '0')}` : '0:30'}
                          </div>
                        </div>

                        {/* Title & details */}
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-sm text-slate-800 dark:text-slate-200 truncate">
                            {video.title}
                          </h4>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[9px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">
                              Source: {video.source}
                            </span>
                            <span className="text-[10px] text-slate-300">•</span>
                            <span className="text-[10px] text-slate-450 dark:text-slate-550 truncate max-w-[200px]" title={video.url}>
                              {video.url}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Video Actions */}
                      <div className="flex items-center space-x-2 pl-4">
                        <button
                          type="button"
                          onClick={() => setFeaturedVideo(index)}
                          className={cn(
                            "text-[10px] font-bold px-2.5 py-1 rounded-full transition-all duration-300",
                            video.isFeatured
                              ? "bg-bloom-pink-100 text-bloom-pink-700 dark:bg-pink-950/50 dark:text-pink-400 border border-bloom-pink-200"
                              : "bg-slate-100 text-slate-650 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800"
                          )}
                        >
                          {video.isFeatured ? '★ Featured' : 'Set Featured'}
                        </button>
                        
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeVideo(index)}
                          className="h-8 w-8 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded-full"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Product Details */}
        <Card>
          <CardHeader>
            <CardTitle>Product Details</CardTitle>
            <CardDescription>Select product characteristics and specifications</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {(formData.details || []).map((detail, index) => (
              <div key={index} className="flex items-center space-x-2">
                <Select
                  value={detail}
                  onValueChange={(value) => handleDetailChange(index, value)}
                >
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Select a product detail" />
                  </SelectTrigger>
                  <SelectContent disablePortal>
                    {PRODUCT_DETAILS_OPTIONS.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeDetail(index)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              onClick={addDetail}
            >
              Add Detail
            </Button>
          </CardContent>
        </Card>

        {/* Care Instructions */}
        <Card>
          <CardHeader>
            <CardTitle>Care Instructions</CardTitle>
            <CardDescription>Add care and maintenance instructions for customers</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {(formData.careInstructions || []).map((instruction, index) => (
              <div key={index} className="flex items-center space-x-2">
                <Select
                  value={instruction}
                  onValueChange={(value) => handleCareInstructionChange(index, value)}
                >
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Select a care instruction" />
                  </SelectTrigger>
                  <SelectContent disablePortal>
                    {CARE_INSTRUCTIONS_OPTIONS.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeCareInstruction(index)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              onClick={addCareInstruction}
            >
              Add Care Instruction
            </Button>
          </CardContent>
        </Card>

        {/* Enhanced Customization Section */}
        <Card className="border-2 border-dashed border-purple-200 bg-gradient-to-br from-purple-50 to-pink-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-purple-800">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100">
                <Wand2 className="h-5 w-5 text-purple-600" />
              </div>
              Product Customization
            </CardTitle>
            <CardDescription className="text-purple-600">
              Enable customers to personalize this product with photos, messages, and add-ons
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Main Toggle */}
            <div className="flex items-center justify-between rounded-lg border border-purple-200 bg-white p-4">
              <div className="flex items-center space-x-3">
                <Switch
                  id="isCustomizable"
                  checked={formData.isCustomizable}
                  onCheckedChange={(checked) => 
                    setFormData(prev => ({ ...prev, isCustomizable: checked }))
                  }
                />
                <div>
                  <Label htmlFor="isCustomizable" className="text-base font-medium">Enable Product Customization</Label>
                  <p className="text-sm text-gray-500">Allow customers to personalize this product</p>
                </div>
              </div>
              {formData.isCustomizable && (
                <Badge variant="secondary" className="bg-purple-100 text-purple-700">
                  <Wand2 className="mr-1 h-3 w-3" />
                  Customizable
                </Badge>
              )}
            </div>

            {formData.isCustomizable && (
              <div className="space-y-6 rounded-lg border border-purple-200 bg-white p-6">
                {/* Photo Upload Option */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100">
                        <Camera className="h-4 w-4 text-blue-600" />
                      </div>
                      <div>
                        <Label htmlFor="allowPhotoUpload" className="text-base font-medium">Photo Upload</Label>
                        <p className="text-sm text-gray-500">Allow customers to upload personal photos</p>
                      </div>
                    </div>
                    <Switch
                      id="allowPhotoUpload"
                      checked={formData.customizationOptions?.allowPhotoUpload}
                      onCheckedChange={(checked) => 
                        setFormData(prev => ({
                          ...prev,
                          customizationOptions: {
                            ...prev.customizationOptions,
                            allowPhotoUpload: checked
                          }
                        }))
                      }
                    />
                  </div>
                </div>

                <Separator />

                {/* Number Input Option */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100">
                        <Hash className="h-4 w-4 text-green-600" />
                      </div>
                      <div>
                        <Label htmlFor="allowNumberInput" className="text-base font-medium">Number Input</Label>
                        <p className="text-sm text-gray-500">Allow customers to enter custom numbers (age, quantity, etc.)</p>
                      </div>
                    </div>
                    <Switch
                      id="allowNumberInput"
                      checked={formData.customizationOptions?.allowNumberInput}
                      onCheckedChange={(checked) => 
                        setFormData(prev => ({
                          ...prev,
                          customizationOptions: {
                            ...prev.customizationOptions,
                            allowNumberInput: checked
                          }
                        }))
                      }
                    />
                  </div>
                  {formData.customizationOptions?.allowNumberInput && (
                    <div className="ml-11">
                      <Input
                        placeholder="Number input label (e.g., 'Enter age', 'Quantity')"
                        value={formData.customizationOptions?.numberInputLabel}
                        onChange={(e) => 
                          setFormData(prev => ({
                            ...prev,
                            customizationOptions: {
                              ...prev.customizationOptions,
                              numberInputLabel: e.target.value
                            }
                          }))
                        }
                        className="max-w-md"
                      />
                    </div>
                  )}
                </div>

                <Separator />

                {/* Message Card Option */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-yellow-100">
                        <MessageSquare className="h-4 w-4 text-yellow-600" />
                      </div>
                      <div>
                        <Label htmlFor="allowMessageCard" className="text-base font-medium">Message Card</Label>
                        <p className="text-sm text-gray-500">Allow customers to add personalized messages</p>
                      </div>
                    </div>
                    <Switch
                      id="allowMessageCard"
                      checked={formData.customizationOptions?.allowMessageCard}
                      onCheckedChange={(checked) => 
                        setFormData(prev => ({
                          ...prev,
                          customizationOptions: {
                            ...prev.customizationOptions,
                            allowMessageCard: checked
                          }
                        }))
                      }
                    />
                  </div>
                  {formData.customizationOptions?.allowMessageCard && (
                    <div className="ml-11 flex items-center space-x-2">
                      <IndianRupee className="h-4 w-4 text-gray-400" />
                      <Input
                        type="number"
                        placeholder="Message card price"
                        value={formData.customizationOptions?.messageCardPrice}
                        onChange={(e) => 
                          setFormData(prev => ({
                            ...prev,
                            customizationOptions: {
                              ...prev.customizationOptions,
                              messageCardPrice: parseFloat(e.target.value) || 0
                            }
                          }))
                        }
                        className="w-32"
                      />
                    </div>
                  )}
                </div>

                <Separator />

                {/* Name/Letter Personalization Option */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-pink-100">
                        <Wand2 className="h-4 w-4 text-pink-600" />
                      </div>
                      <div>
                        <Label htmlFor="personalizationEnabled" className="text-base font-medium">Name/Letter Personalization</Label>
                        <p className="text-sm text-gray-500">Allow customers to input customized name/word text (e.g. Letter Bouquets)</p>
                      </div>
                    </div>
                    <Switch
                      id="personalizationEnabled"
                      checked={formData.personalizationEnabled || false}
                      onCheckedChange={(checked) => 
                        setFormData(prev => ({
                          ...prev,
                          personalizationEnabled: checked
                        }))
                      }
                    />
                  </div>
                  {formData.personalizationEnabled && (
                    <div className="ml-11 space-y-6 pt-2 border-l-2 border-pink-100 pl-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">Customization Type</Label>
                          <Select
                            value={formData.personalizationType || 'name'}
                            onValueChange={(val: any) => setFormData(prev => ({ ...prev, personalizationType: val }))}
                          >
                            <SelectTrigger className="w-full">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent disablePortal>
                              <SelectItem value="name">Name</SelectItem>
                              <SelectItem value="word">Word</SelectItem>
                              <SelectItem value="text">Text</SelectItem>
                              <SelectItem value="letter-bouquet">Letter Bouquet</SelectItem>
                              <SelectItem value="custom-message">Custom Message</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">Convert Input Case</Label>
                          <Select
                            value={formData.textTransform || 'original'}
                            onValueChange={(val: any) => setFormData(prev => ({ ...prev, textTransform: val }))}
                          >
                            <SelectTrigger className="w-full">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent disablePortal>
                              <SelectItem value="original">Original Case (No Change)</SelectItem>
                              <SelectItem value="uppercase">UPPERCASE</SelectItem>
                              <SelectItem value="lowercase">lowercase</SelectItem>
                              <SelectItem value="titlecase">Title Case</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">Field Label</Label>
                          <Input
                            placeholder="e.g. Recipient Name, Name on Bouquet"
                            value={formData.fieldLabel || ''}
                            onChange={(e) => setFormData(prev => ({ ...prev, fieldLabel: e.target.value }))}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">Placeholder Text</Label>
                          <Input
                            placeholder="e.g. Enter Name"
                            value={formData.placeholder || ''}
                            onChange={(e) => setFormData(prev => ({ ...prev, placeholder: e.target.value }))}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">Minimum Characters</Label>
                          <Input
                            type="number"
                            min={1}
                            value={formData.minCharacters || 1}
                            onChange={(e) => setFormData(prev => ({ ...prev, minCharacters: Math.max(1, Number(e.target.value)) }))}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">Maximum Characters</Label>
                          <Input
                            type="number"
                            min={1}
                            value={formData.maxCharacters || 10}
                            onChange={(e) => setFormData(prev => ({ ...prev, maxCharacters: Math.max(1, Number(e.target.value)) }))}
                          />
                        </div>
                      </div>

                      <div className="space-y-3">
                        <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">Allowed Characters</Label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-900/5">
                          {[
                            { key: 'alphabets', label: 'Alphabets' },
                            { key: 'numbers', label: 'Numbers' },
                            { key: 'spaces', label: 'Spaces' },
                            { key: 'hyphen', label: 'Hyphen (-)' },
                            { key: 'ampersand', label: 'Ampersand (&)' },
                            { key: 'period', label: 'Period (.)' },
                            { key: 'emoji', label: 'Emoji' },
                          ].map((item) => (
                            <label key={item.key} className="flex items-center space-x-2 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
                              <input
                                type="checkbox"
                                className="rounded border-slate-300 text-bloom-pink-650 focus:ring-bloom-pink-500 h-4 w-4"
                                checked={!!formData.allowedCharacters?.[item.key as keyof typeof formData.allowedCharacters]}
                                onChange={(e) => {
                                  const newAllowed = {
                                    alphabets: true,
                                    numbers: false,
                                    spaces: true,
                                    hyphen: false,
                                    ampersand: false,
                                    period: false,
                                    emoji: false,
                                    ...formData.allowedCharacters,
                                    [item.key]: e.target.checked
                                  };
                                  setFormData(prev => ({ ...prev, allowedCharacters: newAllowed }));
                                }}
                              />
                              <span>{item.label}</span>
                            </label>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/30">
                        <div className="space-y-0.5">
                          <Label className="text-xs font-bold text-slate-750">Required Field</Label>
                          <p className="text-[11px] text-slate-500">Customer cannot add the product to the cart without custom text input.</p>
                        </div>
                        <Switch
                          checked={formData.personalizationRequired || false}
                          onCheckedChange={(checked) => setFormData(prev => ({ ...prev, personalizationRequired: checked }))}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">Helper Text</Label>
                        <Input
                          placeholder="e.g. Maximum 10 characters."
                          value={formData.helperText || ''}
                          onChange={(e) => setFormData(prev => ({ ...prev, helperText: e.target.value }))}
                        />
                      </div>

                      <Separator />

                      <div className="space-y-4">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                          <IndianRupee className="h-4 w-4 text-bloom-pink-500" />
                          <span>Personalization Character Pricing (Optional)</span>
                        </h4>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="space-y-2">
                            <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">Base Included Characters</Label>
                            <Input
                              type="number"
                              min={0}
                              value={formData.baseIncludedCharacters || 0}
                              onChange={(e) => setFormData(prev => ({ ...prev, baseIncludedCharacters: Math.max(0, Number(e.target.value)) }))}
                            />
                            <p className="text-[10px] text-slate-400">Characters included in base product price.</p>
                          </div>

                          <div className="space-y-2">
                            <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">Price Per Additional Char</Label>
                            <Input
                              type="number"
                              min={0}
                              value={formData.pricePerCharacter || 0}
                              onChange={(e) => setFormData(prev => ({ ...prev, pricePerCharacter: Math.max(0, Number(e.target.value)) }))}
                            />
                            <p className="text-[10px] text-slate-400">Extra fee charged for each additional character.</p>
                          </div>

                          <div className="space-y-2">
                            <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">Max Extra Price Limit</Label>
                            <Input
                              type="number"
                              min={0}
                              value={formData.maxExtraPrice || 0}
                              onChange={(e) => setFormData(prev => ({ ...prev, maxExtraPrice: Math.max(0, Number(e.target.value)) }))}
                            />
                            <p className="text-[10px] text-slate-400">Capped limit for personalization extra charges.</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <Separator />

                {/* Add-ons Section */}
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold text-gray-800">Add-ons</h4>
                  
                  {/* Flower Add-ons */}
                  <div className="space-y-3 rounded-lg border border-green-200 bg-green-50 p-4">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center space-x-2">
                        <Flower2 className="h-5 w-5 text-green-600" />
                        <Label className="text-base font-medium text-green-800">Flower Add-ons</Label>
                      </div>
                      <div className="flex items-center space-x-2 bg-white/60 px-3 py-1.5 rounded-lg border border-green-205">
                        <Switch
                          id="useSameFlowerImage"
                          checked={formData.customizationOptions?.useSameFlowerImage || false}
                          onCheckedChange={(checked) => 
                            setFormData(prev => ({
                              ...prev,
                              customizationOptions: {
                                ...prev.customizationOptions,
                                useSameFlowerImage: checked
                              }
                            }))
                          }
                        />
                        <Label htmlFor="useSameFlowerImage" className="text-xs font-semibold text-green-800 cursor-pointer">Use same image for all flowers</Label>
                      </div>
                    </div>

                    {formData.customizationOptions?.useSameFlowerImage && (
                      <div className="space-y-1.5 p-3 bg-white rounded-lg border border-green-200 shadow-sm">
                        <Label className="text-xs font-semibold text-green-850">Group Flower Image</Label>
                        <div className="flex items-center gap-2">
                          <div className="relative flex-1">
                            <Input
                              type="text"
                              placeholder="Group image URL or upload file..."
                              value={formData.customizationOptions?.flowerGroupImage || ""}
                              onChange={(e) => 
                                setFormData(prev => ({
                                  ...prev,
                                  customizationOptions: {
                                    ...prev.customizationOptions,
                                    flowerGroupImage: e.target.value
                                  }
                                }))
                              }
                              className="text-xs h-9 pr-10 bg-slate-50"
                            />
                            <label className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer p-1 rounded hover:bg-gray-150 text-gray-400">
                              {isUploadingFlowerGroup ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-500" />
                              ) : (
                                <Upload className="h-3.5 w-3.5" />
                              )}
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleFlowerGroupImageUpload}
                                disabled={isUploadingFlowerGroup}
                                className="hidden"
                              />
                            </label>
                          </div>
                          {formData.customizationOptions?.flowerGroupImage && (
                            <div className="relative">
                              <img
                                src={getImageUrl(formData.customizationOptions.flowerGroupImage)}
                                alt="Group Flower"
                                className="h-9 w-9 object-cover rounded-md border"
                              />
                              <button
                                type="button"
                                onClick={() => setFormData(prev => ({
                                  ...prev,
                                  customizationOptions: {
                                    ...prev.customizationOptions,
                                    flowerGroupImage: ""
                                  }
                                }))}
                                className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full p-0.5"
                              >
                                <X className="h-2 w-2" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="space-y-2.5 bg-white/40 p-3 rounded-lg border border-green-200/50">
                      <div className="flex space-x-2">
                        <Input
                          placeholder="Flower name (e.g., 'Red Roses')"
                          value={newFlowerAddon.name}
                          onChange={(e) => setNewFlowerAddon(prev => ({ ...prev, name: e.target.value }))}
                          className="flex-1 text-sm h-10"
                        />
                        <div className="flex items-center space-x-1">
                          <IndianRupee className="h-4 w-4 text-gray-400" />
                          <Input
                            type="number"
                            placeholder="Price"
                            value={newFlowerAddon.price || ""}
                            onChange={(e) => setNewFlowerAddon(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                            className="w-24 text-sm h-10"
                          />
                        </div>
                      </div>
                      
                      {!formData.customizationOptions?.useSameFlowerImage && (
                        <div className="flex items-center gap-2">
                          <div className="relative flex-1">
                            <Input
                              placeholder="Image URL or upload file..."
                              value={newFlowerAddon.image || ""}
                              onChange={(e) => setNewFlowerAddon(prev => ({ ...prev, image: e.target.value }))}
                              className="text-xs h-9 pr-10"
                            />
                            <label className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer p-1 rounded hover:bg-gray-100 text-gray-500">
                              {isUploadingNewFlower ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-500" />
                              ) : (
                                <Upload className="h-3.5 w-3.5" />
                              )}
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleNewFlowerImageUpload}
                                disabled={isUploadingNewFlower}
                                className="hidden"
                              />
                            </label>
                          </div>
                          {newFlowerAddon.image && (
                            <div className="relative">
                              <img
                                src={getImageUrl(newFlowerAddon.image)}
                                alt="Flower Preview"
                                className="h-9 w-9 object-cover rounded-md border"
                              />
                              <button
                                type="button"
                                onClick={() => setNewFlowerAddon(prev => ({ ...prev, image: "" }))}
                                className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5"
                              >
                                <X className="h-2.5 w-2.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                      
                      <Button 
                        type="button" 
                        onClick={addFlowerAddon} 
                        size="sm"
                        className="bg-green-600 hover:bg-green-700 w-full"
                      >
                        <Plus className="h-4 w-4 mr-2" /> Add Flower Option
                      </Button>
                    </div>

                    <div className="space-y-2 mt-3">
                      {formData.customizationOptions?.addons?.flowers.map((flower, index) => (
                        <div key={index} className="flex items-center justify-between bg-white p-3 rounded-lg border border-green-200 shadow-sm flex-wrap gap-2">
                          <div className="flex items-center space-x-3 min-w-0 flex-1">
                            {flower.image ? (
                              <img
                                src={getImageUrl(flower.image)}
                                alt={flower.name}
                                className="h-10 w-10 object-cover rounded-md border flex-shrink-0"
                              />
                            ) : (
                              <Flower2 className="h-5 w-5 text-green-600 flex-shrink-0" />
                            )}
                            <div className="flex flex-col min-w-0">
                              <span className="font-semibold text-sm text-gray-800 truncate">{flower.name}</span>
                              <span className="text-xs text-gray-500 font-medium">₹{flower.price}</span>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            {!formData.customizationOptions?.useSameFlowerImage && (
                              <div className="relative w-36">
                                <Input
                                  placeholder="Edit image url..."
                                  value={flower.image || ""}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setFormData(prev => {
                                      const updatedFlowers = [...(prev.customizationOptions.addons?.flowers || [])];
                                      updatedFlowers[index] = { ...updatedFlowers[index], image: val };
                                      return {
                                        ...prev,
                                        customizationOptions: {
                                          ...prev.customizationOptions,
                                          addons: {
                                            ...prev.customizationOptions.addons,
                                            flowers: updatedFlowers
                                          }
                                        }
                                      };
                                    });
                                  }}
                                  className="text-[10px] h-7 pr-7"
                                />
                                <label className="absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer p-0.5 rounded hover:bg-gray-150 text-gray-400">
                                  <Upload className="h-3 w-3" />
                                  <input
                                    type="file"
                                    accept="image/*"
                                    onChange={async (e) => {
                                      const file = e.target.files?.[0];
                                      if (!file) return;
                                      const url = await handleUploadImage(file);
                                      if (url) {
                                        setFormData(prev => {
                                          const updatedFlowers = [...(prev.customizationOptions.addons?.flowers || [])];
                                          updatedFlowers[index] = { ...updatedFlowers[index], image: url };
                                          return {
                                            ...prev,
                                            customizationOptions: {
                                              ...prev.customizationOptions,
                                              addons: {
                                                ...prev.customizationOptions.addons,
                                                flowers: updatedFlowers
                                              }
                                            }
                                          };
                                        });
                                        toast({ title: "Success", description: "Image uploaded" });
                                      }
                                    }}
                                    className="hidden"
                                  />
                                </label>
                              </div>
                            )}
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeAddon('flower', index)}
                              className="text-red-500 hover:text-red-700 hover:bg-red-50 h-8 w-8 p-0"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Chocolate Add-ons */}
                  <div className="space-y-3 rounded-lg border border-orange-200 bg-orange-50 p-4">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center space-x-2">
                        <Gift className="h-5 w-5 text-orange-600" />
                        <Label className="text-base font-medium text-orange-800">Chocolate Add-ons</Label>
                      </div>
                      <div className="flex items-center space-x-2 bg-white/60 px-3 py-1.5 rounded-lg border border-orange-205">
                        <Switch
                          id="useSameChocolateImage"
                          checked={formData.customizationOptions?.useSameChocolateImage || false}
                          onCheckedChange={(checked) => 
                            setFormData(prev => ({
                              ...prev,
                              customizationOptions: {
                                ...prev.customizationOptions,
                                useSameChocolateImage: checked
                              }
                            }))
                          }
                        />
                        <Label htmlFor="useSameChocolateImage" className="text-xs font-semibold text-orange-800 cursor-pointer">Use same image for all chocolates</Label>
                      </div>
                    </div>

                    {formData.customizationOptions?.useSameChocolateImage && (
                      <div className="space-y-1.5 p-3 bg-white rounded-lg border border-orange-200 shadow-sm">
                        <Label className="text-xs font-semibold text-orange-850">Group Chocolate Image</Label>
                        <div className="flex items-center gap-2">
                          <div className="relative flex-1">
                            <Input
                              type="text"
                              placeholder="Group image URL or upload file..."
                              value={formData.customizationOptions?.chocolateGroupImage || ""}
                              onChange={(e) => 
                                setFormData(prev => ({
                                  ...prev,
                                  customizationOptions: {
                                    ...prev.customizationOptions,
                                    chocolateGroupImage: e.target.value
                                  }
                                }))
                              }
                              className="text-xs h-9 pr-10 bg-slate-50"
                            />
                            <label className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer p-1 rounded hover:bg-gray-150 text-gray-400">
                              {isUploadingChocolateGroup ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-500" />
                              ) : (
                                <Upload className="h-3.5 w-3.5" />
                              )}
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleChocolateGroupImageUpload}
                                disabled={isUploadingChocolateGroup}
                                className="hidden"
                              />
                            </label>
                          </div>
                          {formData.customizationOptions?.chocolateGroupImage && (
                            <div className="relative">
                              <img
                                src={getImageUrl(formData.customizationOptions.chocolateGroupImage)}
                                alt="Group Chocolate"
                                className="h-9 w-9 object-cover rounded-md border"
                              />
                              <button
                                type="button"
                                onClick={() => setFormData(prev => ({
                                  ...prev,
                                  customizationOptions: {
                                    ...prev.customizationOptions,
                                    chocolateGroupImage: ""
                                  }
                                }))}
                                className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full p-0.5"
                              >
                                <X className="h-2 w-2" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="space-y-2.5 bg-white/40 p-3 rounded-lg border border-orange-200/50">
                      <div className="flex space-x-2">
                        <Input
                          placeholder="Chocolate name (e.g., 'Dark Chocolate Truffles')"
                          value={newChocolateAddon.name}
                          onChange={(e) => setNewChocolateAddon(prev => ({ ...prev, name: e.target.value }))}
                          className="flex-1 text-sm h-10"
                        />
                        <div className="flex items-center space-x-1">
                          <IndianRupee className="h-4 w-4 text-gray-400" />
                          <Input
                            type="number"
                            placeholder="Price"
                            value={newChocolateAddon.price || ""}
                            onChange={(e) => setNewChocolateAddon(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                            className="w-24 text-sm h-10"
                          />
                        </div>
                      </div>
                      
                      {!formData.customizationOptions?.useSameChocolateImage && (
                        <div className="flex items-center gap-2">
                          <div className="relative flex-1">
                            <Input
                              placeholder="Image URL or upload file..."
                              value={newChocolateAddon.image || ""}
                              onChange={(e) => setNewChocolateAddon(prev => ({ ...prev, image: e.target.value }))}
                              className="text-xs h-9 pr-10"
                            />
                            <label className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer p-1 rounded hover:bg-gray-100 text-gray-500">
                              {isUploadingNewChocolate ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-500" />
                              ) : (
                                <Upload className="h-3.5 w-3.5" />
                              )}
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleNewChocolateImageUpload}
                                disabled={isUploadingNewChocolate}
                                className="hidden"
                              />
                            </label>
                          </div>
                          {newChocolateAddon.image && (
                            <div className="relative">
                              <img
                                src={getImageUrl(newChocolateAddon.image)}
                                alt="Chocolate Preview"
                                className="h-9 w-9 object-cover rounded-md border"
                              />
                              <button
                                type="button"
                                onClick={() => setNewChocolateAddon(prev => ({ ...prev, image: "" }))}
                                className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5"
                              >
                                <X className="h-2.5 w-2.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                      
                      <Button 
                        type="button" 
                        onClick={addChocolateAddon} 
                        size="sm"
                        className="bg-orange-600 hover:bg-orange-700 w-full"
                      >
                        <Plus className="h-4 w-4 mr-2" /> Add Chocolate Option
                      </Button>
                    </div>

                    <div className="space-y-2 mt-3">
                      {formData.customizationOptions?.addons?.chocolates.map((chocolate, index) => (
                        <div key={index} className="flex items-center justify-between bg-white p-3 rounded-lg border border-orange-200 shadow-sm flex-wrap gap-2">
                          <div className="flex items-center space-x-3 min-w-0 flex-1">
                            {chocolate.image ? (
                              <img
                                src={getImageUrl(chocolate.image)}
                                alt={chocolate.name}
                                className="h-10 w-10 object-cover rounded-md border flex-shrink-0"
                              />
                            ) : (
                              <Gift className="h-5 w-5 text-orange-600 flex-shrink-0" />
                            )}
                            <div className="flex flex-col min-w-0">
                              <span className="font-semibold text-sm text-gray-800 truncate">{chocolate.name}</span>
                              <span className="text-xs text-gray-500 font-medium">₹{chocolate.price}</span>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            {!formData.customizationOptions?.useSameChocolateImage && (
                              <div className="relative w-36">
                                <Input
                                  placeholder="Edit image url..."
                                  value={chocolate.image || ""}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setFormData(prev => {
                                      const updatedChocolates = [...(prev.customizationOptions.addons?.chocolates || [])];
                                      updatedChocolates[index] = { ...updatedChocolates[index], image: val };
                                      return {
                                        ...prev,
                                        customizationOptions: {
                                          ...prev.customizationOptions,
                                          addons: {
                                            ...prev.customizationOptions.addons,
                                            chocolates: updatedChocolates
                                          }
                                        }
                                      };
                                    });
                                  }}
                                  className="text-[10px] h-7 pr-7"
                                />
                                <label className="absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer p-0.5 rounded hover:bg-gray-150 text-gray-400">
                                  <Upload className="h-3 w-3" />
                                  <input
                                    type="file"
                                    accept="image/*"
                                    onChange={async (e) => {
                                      const file = e.target.files?.[0];
                                      if (!file) return;
                                      const url = await handleUploadImage(file);
                                      if (url) {
                                        setFormData(prev => {
                                          const updatedChocolates = [...(prev.customizationOptions.addons?.chocolates || [])];
                                          updatedChocolates[index] = { ...updatedChocolates[index], image: url };
                                          return {
                                            ...prev,
                                            customizationOptions: {
                                              ...prev.customizationOptions,
                                              addons: {
                                                ...prev.customizationOptions.addons,
                                                chocolates: updatedChocolates
                                              }
                                            }
                                          };
                                        });
                                        toast({ title: "Success", description: "Image uploaded" });
                                      }
                                    }}
                                    className="hidden"
                                  />
                                </label>
                              </div>
                            )}
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeAddon('chocolate', index)}
                              className="text-red-500 hover:text-red-750 hover:bg-red-50 h-8 w-8 p-0"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Preview Image */}
                <div className="space-y-3">
                  <Label className="text-base font-medium">Preview Image</Label>
                  <p className="text-sm text-gray-500">Image URL or upload for the customization preview</p>
                  
                  <div className="flex items-center space-x-2">
                    <div className="relative flex-1">
                      <Input
                        type="text"
                        placeholder="https://example.com/preview-image.jpg"
                        value={formData.customizationOptions?.previewImage || ""}
                        onChange={(e) => 
                          setFormData(prev => ({
                            ...prev,
                            customizationOptions: {
                              ...prev.customizationOptions,
                              previewImage: e.target.value
                            }
                          }))
                        }
                        className="pr-10"
                      />
                      <label className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer p-1.5 rounded-md hover:bg-gray-100 text-gray-500 flex items-center justify-center">
                        {isUploadingPreview ? (
                          <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
                        ) : (
                          <Upload className="h-4 w-4" />
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handlePreviewImageUpload}
                          disabled={isUploadingPreview}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                  
                  {formData.customizationOptions?.previewImage && (
                    <div className="mt-2 relative inline-block">
                      <img
                        src={getImageUrl(formData.customizationOptions.previewImage)}
                        alt="Customization Preview"
                        className="h-20 w-20 object-cover rounded-md border"
                      />
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({
                          ...prev,
                          customizationOptions: {
                            ...prev.customizationOptions,
                            previewImage: ""
                          }
                        }))}
                        className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full p-0.5 hover:bg-red-600 transition-colors shadow-sm"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Combo Items Section - Only show when category is "combos" */}
        {formData.category === "combos" && (
          <Card className="border-2 border-dashed border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-blue-800">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
                  <Gift className="h-5 w-5 text-blue-600" />
                </div>
                Combo Items
              </CardTitle>
              <CardDescription className="text-blue-600">
                Add multiple items to create a perfect combo package
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Combo Name and Description */}
              <div className="space-y-4 rounded-lg border border-blue-200 bg-white p-4">
                <h4 className="text-lg font-semibold text-gray-800">Combo Details</h4>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="comboName">Combo Name</Label>
                    <Input
                      id="comboName"
                      value={formData.comboName || ""}
                      onChange={(e) => setFormData(prev => ({ ...prev, comboName: e.target.value }))}
                      placeholder="e.g., Birthday Special Combo"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="comboDescription">Combo Description</Label>
                    <Textarea
                      id="comboDescription"
                      value={formData.comboDescription || ""}
                      onChange={(e) => setFormData(prev => ({ ...prev, comboDescription: e.target.value }))}
                      placeholder="Describe what's included in this combo"
                      rows={2}
                    />
                  </div>
                </div>
              </div>

              {/* Add New Combo Item */}
              <div className="space-y-4 rounded-lg border border-blue-200 bg-white p-4">
                <h4 className="text-lg font-semibold text-gray-800">Add New Item</h4>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="newItemName">Item Name *</Label>
                      <Input
                        id="newItemName"
                        value={newComboItem.name}
                        onChange={(e) => setNewComboItem(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="e.g., Red Roses, Chocolate Cake"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="newItemImage">Item Image URL</Label>
                      <Input
                        id="newItemImage"
                        value={newComboItem.image}
                        onChange={(e) => setNewComboItem(prev => ({ ...prev, image: e.target.value }))}
                        placeholder="https://example.com/image.jpg"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="newItemDescription">Item Description</Label>
                    <Textarea
                      id="newItemDescription"
                      value={newComboItem.description}
                      onChange={(e) => setNewComboItem(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Describe this item"
                      rows={2}
                    />
                  </div>
                  
                  {/* Pricing and Quantity Fields */}
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div className="space-y-2">
                      <Label htmlFor="newItemPrice">Item Price (₹) *</Label>
                      <Input
                        id="newItemPrice"
                        type="number"
                        value={newComboItem.price}
                        onChange={(e) => setNewComboItem(prev => ({ ...prev, price: Number(e.target.value) }))}
                        placeholder="0"
                        min="0"
                        step="0.01"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="newItemQuantity">Default Quantity</Label>
                      <Input
                        id="newItemQuantity"
                        type="number"
                        value={newComboItem.quantity}
                        onChange={(e) => setNewComboItem(prev => ({ ...prev, quantity: Number(e.target.value) }))}
                        placeholder="1"
                        min="1"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="newItemNotes">Notes (Optional)</Label>
                      <Input
                        id="newItemNotes"
                        value={newComboItem.notes}
                        onChange={(e) => setNewComboItem(prev => ({ ...prev, notes: e.target.value }))}
                        placeholder="Special instructions or notes"
                      />
                    </div>
                  </div>
                  
                  {/* Customization Options for New Item */}
                  <div className="space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
                    <h5 className="font-medium text-gray-800">Customization Options</h5>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="allowMessage"
                          checked={newComboItem.customizationOptions.allowMessage}
                          onCheckedChange={(checked) => 
                            setNewComboItem(prev => ({
                              ...prev,
                              customizationOptions: {
                                ...prev.customizationOptions,
                                allowMessage: checked
                              }
                            }))
                          }
                        />
                        <Label htmlFor="allowMessage">Allow Message</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="allowColorChoice"
                          checked={newComboItem.customizationOptions.allowColorChoice}
                          onCheckedChange={(checked) => 
                            setNewComboItem(prev => ({
                              ...prev,
                              customizationOptions: {
                                ...prev.customizationOptions,
                                allowColorChoice: checked
                              }
                            }))
                          }
                        />
                        <Label htmlFor="allowColorChoice">Allow Color Choice</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="allowSizeChoice"
                          checked={newComboItem.customizationOptions.allowSizeChoice}
                          onCheckedChange={(checked) => 
                            setNewComboItem(prev => ({
                              ...prev,
                              customizationOptions: {
                                ...prev.customizationOptions,
                                allowSizeChoice: checked
                              }
                            }))
                          }
                        />
                        <Label htmlFor="allowSizeChoice">Allow Size Choice</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="allowQuantity"
                          checked={newComboItem.customizationOptions.allowQuantity}
                          onCheckedChange={(checked) => 
                            setNewComboItem(prev => ({
                              ...prev,
                              customizationOptions: {
                                ...prev.customizationOptions,
                                allowQuantity: checked
                              }
                            }))
                          }
                        />
                        <Label htmlFor="allowQuantity">Allow Quantity</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="allowPhotoUpload"
                          checked={newComboItem.customizationOptions.allowPhotoUpload}
                          onCheckedChange={(checked) => 
                            setNewComboItem(prev => ({
                              ...prev,
                              customizationOptions: {
                                ...prev.customizationOptions,
                                allowPhotoUpload: checked
                              }
                            }))
                          }
                        />
                        <Label htmlFor="allowPhotoUpload">Allow Photo Upload</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="allowCustomText"
                          checked={newComboItem.customizationOptions.allowCustomText}
                          onCheckedChange={(checked) => 
                            setNewComboItem(prev => ({
                              ...prev,
                              customizationOptions: {
                                ...prev.customizationOptions,
                                allowCustomText: checked
                              }
                            }))
                          }
                        />
                        <Label htmlFor="allowCustomText">Allow Custom Text</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="allowAddons"
                          checked={newComboItem.customizationOptions.allowAddons}
                          onCheckedChange={(checked) => 
                            setNewComboItem(prev => ({
                              ...prev,
                              customizationOptions: {
                                ...prev.customizationOptions,
                                allowAddons: checked
                              }
                            }))
                          }
                        />
                        <Label htmlFor="allowAddons">Allow Add-ons</Label>
                      </div>
                    </div>

                    {/* Conditional fields based on switches */}
                    {newComboItem.customizationOptions.allowMessage && (
                      <div className="space-y-2">
                        <Label htmlFor="messageLabel">Message Label</Label>
                        <Input
                          id="messageLabel"
                          value={newComboItem.customizationOptions.messageLabel}
                          onChange={(e) => 
                            setNewComboItem(prev => ({
                              ...prev,
                              customizationOptions: {
                                ...prev.customizationOptions,
                                messageLabel: e.target.value
                              }
                            }))
                          }
                          placeholder="e.g., Birthday Message"
                        />
                      </div>
                    )}

                    {newComboItem.customizationOptions.allowColorChoice && (
                      <div className="space-y-2">
                        <Label>Color Options</Label>
                        <div className="flex space-x-2">
                          <Input
                            value={newColorOption}
                            onChange={(e) => setNewColorOption(e.target.value)}
                            placeholder="e.g., Red, Pink, White"
                          />
                          <Button type="button" onClick={() => addColorOption(-1)} size="sm">
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                        {newComboItem.customizationOptions.colorOptions.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {newComboItem.customizationOptions.colorOptions.map((color, index) => (
                              <Badge key={index} variant="outline" className="flex items-center gap-1">
                                {color}
                                <X
                                  className="h-3 w-3 cursor-pointer"
                                  onClick={() => {
                                    setNewComboItem(prev => ({
                                      ...prev,
                                      customizationOptions: {
                                        ...prev.customizationOptions,
                                        colorOptions: prev.customizationOptions.colorOptions.filter((_, i) => i !== index)
                                      }
                                    }));
                                  }}
                                />
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {newComboItem.customizationOptions.allowSizeChoice && (
                      <div className="space-y-2">
                        <Label>Size Options</Label>
                        <div className="flex space-x-2">
                          <Input
                            value={newSizeOption}
                            onChange={(e) => setNewSizeOption(e.target.value)}
                            placeholder="e.g., Small, Medium, Large"
                          />
                          <Button type="button" onClick={() => addSizeOption(-1)} size="sm">
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                        {newComboItem.customizationOptions.sizeOptions.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {newComboItem.customizationOptions.sizeOptions.map((size, index) => (
                              <Badge key={index} variant="outline" className="flex items-center gap-1">
                                {size}
                                <X
                                  className="h-3 w-3 cursor-pointer"
                                  onClick={() => {
                                    setNewComboItem(prev => ({
                                      ...prev,
                                      customizationOptions: {
                                        ...prev.customizationOptions,
                                        sizeOptions: prev.customizationOptions.sizeOptions.filter((_, i) => i !== index)
                                      }
                                    }));
                                  }}
                                />
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {newComboItem.customizationOptions.allowQuantity && (
                      <div className="space-y-2">
                        <Label htmlFor="maxQuantity">Maximum Quantity</Label>
                        <Input
                          id="maxQuantity"
                          type="number"
                          value={newComboItem.customizationOptions.maxQuantity}
                          onChange={(e) => 
                            setNewComboItem(prev => ({
                              ...prev,
                              customizationOptions: {
                                ...prev.customizationOptions,
                                maxQuantity: parseInt(e.target.value) || 1
                              }
                            }))
                          }
                          min="1"
                          max="10"
                        />
                      </div>
                    )}

                    {newComboItem.customizationOptions.allowCustomText && (
                      <div className="space-y-2">
                        <Label htmlFor="customTextLabel">Custom Text Label</Label>
                        <Input
                          id="customTextLabel"
                          value={newComboItem.customizationOptions.customTextLabel}
                          onChange={(e) => 
                            setNewComboItem(prev => ({
                              ...prev,
                              customizationOptions: {
                                ...prev.customizationOptions,
                                customTextLabel: e.target.value
                              }
                            }))
                          }
                          placeholder="e.g., Custom Message"
                        />
                      </div>
                    )}

                    {newComboItem.customizationOptions.allowAddons && (
                      <div className="space-y-2">
                        <Label>Add-on Options</Label>
                        <div className="flex space-x-2">
                          <Input
                            value={newAddonOption}
                            onChange={(e) => setNewAddonOption(e.target.value)}
                            placeholder="e.g., Extra Flowers, Premium Wrapping"
                          />
                          <Button type="button" onClick={() => addAddonOption(-1)} size="sm">
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                        {newComboItem.customizationOptions.addonOptions.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {newComboItem.customizationOptions.addonOptions.map((addon, index) => (
                              <Badge key={index} variant="outline" className="flex items-center gap-1">
                                {addon}
                                <X
                                  className="h-3 w-3 cursor-pointer"
                                  onClick={() => {
                                    setNewComboItem(prev => ({
                                      ...prev,
                                      customizationOptions: {
                                        ...prev.customizationOptions,
                                        addonOptions: prev.customizationOptions.addonOptions.filter((_, i) => i !== index)
                                      }
                                    }));
                                  }}
                                />
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Pricing Variants Section */}
                    <div className="space-y-4 rounded-lg border border-orange-200 bg-orange-50 p-4">
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="allowVariants"
                          checked={newComboItem.customizationOptions.allowVariants}
                          onCheckedChange={(checked) => 
                            setNewComboItem(prev => ({
                              ...prev,
                              customizationOptions: {
                                ...prev.customizationOptions,
                                allowVariants: checked
                              }
                            }))
                          }
                        />
                        <Label htmlFor="allowVariants" className="font-medium text-orange-800">Enable Pricing Variants</Label>
                      </div>
                      
                      {newComboItem.customizationOptions.allowVariants && (
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="variantLabel">Variant Label</Label>
                            <Input
                              id="variantLabel"
                              value={newComboItem.customizationOptions.variantLabel}
                              onChange={(e) => 
                                setNewComboItem(prev => ({
                                  ...prev,
                                  customizationOptions: {
                                    ...prev.customizationOptions,
                                    variantLabel: e.target.value
                                  }
                                }))
                              }
                              placeholder="e.g., Size, Weight, Type"
                            />
                          </div>
                          
                          <div className="space-y-2">
                            <Label>Add Variant</Label>
                            <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
                              <Input
                                value={newVariant.name}
                                onChange={(e) => setNewVariant(prev => ({ ...prev, name: e.target.value }))}
                                placeholder="e.g., 1kg, Large, Premium"
                              />
                              <Input
                                type="number"
                                value={newVariant.price}
                                onChange={(e) => setNewVariant(prev => ({ ...prev, price: Number(e.target.value) }))}
                                placeholder="Price"
                                min="0"
                                step="0.01"
                              />
                              <Input
                                value={newVariant.description}
                                onChange={(e) => setNewVariant(prev => ({ ...prev, description: e.target.value }))}
                                placeholder="Description (optional)"
                              />
                            </div>
                            <Button type="button" onClick={() => addVariant(-1)} size="sm" className="bg-orange-600 hover:bg-orange-700">
                              <Plus className="h-4 w-4" />
                              Add Variant
                            </Button>
                          </div>
                          
                          {newComboItem.customizationOptions.variants && newComboItem.customizationOptions.variants.length > 0 && (
                            <div className="space-y-2">
                              <Label>Current Variants</Label>
                              <div className="space-y-2">
                                {newComboItem.customizationOptions.variants.map((variant, index) => (
                                  <div key={index} className="flex items-center justify-between rounded-lg border border-orange-200 bg-white p-3">
                                    <div className="flex-1">
                                      <div className="font-medium">{variant.name}</div>
                                      <div className="text-sm text-gray-600">₹{variant.price}</div>
                                      {variant.description && (
                                        <div className="text-xs text-gray-500">{variant.description}</div>
                                      )}
                                    </div>
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => {
                                        setNewComboItem(prev => ({
                                          ...prev,
                                          customizationOptions: {
                                            ...prev.customizationOptions,
                                            variants: prev.customizationOptions.variants.filter((_, i) => i !== index)
                                          }
                                        }));
                                      }}
                                    >
                                      <X className="h-4 w-4" />
                                    </Button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <Button
                    type="button"
                    onClick={addComboItem}
                    className="w-full bg-blue-600 hover:bg-blue-700"
                    disabled={!newComboItem.name.trim()}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add Item to Combo
                  </Button>
                </div>
              </div>

              {/* Existing Combo Items */}
              {(formData.comboItems || []).length > 0 && (
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold text-gray-800">Combo Items ({formData.comboItems?.length})</h4>
                  <div className="space-y-4">
                    {(formData.comboItems || []).map((item, index) => (
                      <div key={index} className="rounded-lg border border-gray-200 bg-white p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1 space-y-3">
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                              <div className="space-y-2">
                                <Label>Item Name</Label>
                                <Input
                                  value={item.name}
                                  onChange={(e) => updateComboItem(index, 'name', e.target.value)}
                                  placeholder="Item name"
                                />
                              </div>
                              <div className="space-y-2">
                                <Label>Item Image URL</Label>
                                <Input
                                  value={item.image}
                                  onChange={(e) => updateComboItem(index, 'image', e.target.value)}
                                  placeholder="Image URL"
                                />
                              </div>
                            </div>
                            <div className="space-y-2">
                              <Label>Description</Label>
                              <Textarea
                                value={item.description}
                                onChange={(e) => updateComboItem(index, 'description', e.target.value)}
                                placeholder="Item description"
                                rows={2}
                              />
                            </div>
                            
                            {/* Pricing and Quantity Fields for Existing Items */}
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                              <div className="space-y-2">
                                <Label>Item Price (₹)</Label>
                                <Input
                                  type="number"
                                  value={item.price || 0}
                                  onChange={(e) => updateComboItem(index, 'price', Number(e.target.value))}
                                  placeholder="0"
                                  min="0"
                                  step="0.01"
                                />
                              </div>
                              <div className="space-y-2">
                                <Label>Default Quantity</Label>
                                <Input
                                  type="number"
                                  value={item.quantity || 1}
                                  onChange={(e) => updateComboItem(index, 'quantity', Number(e.target.value))}
                                  placeholder="1"
                                  min="1"
                                />
                              </div>
                              <div className="space-y-2">
                                <Label>Notes (Optional)</Label>
                                <Input
                                  value={item.notes || ""}
                                  onChange={(e) => updateComboItem(index, 'notes', e.target.value)}
                                  placeholder="Special instructions or notes"
                                />
                              </div>
                            </div>
                            
                            {/* Customization Options for Existing Item */}
                            <div className="space-y-3 rounded-lg border border-gray-200 bg-gray-50 p-3">
                              <h5 className="font-medium text-gray-800">Customization Options</h5>
                              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                                <div className="flex items-center space-x-2">
                                  <Switch
                                    checked={item.customizationOptions.allowMessage}
                                    onCheckedChange={(checked) => updateComboItemCustomization(index, 'allowMessage', checked)}
                                  />
                                  <Label>Allow Message</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <Switch
                                    checked={item.customizationOptions.allowColorChoice}
                                    onCheckedChange={(checked) => updateComboItemCustomization(index, 'allowColorChoice', checked)}
                                  />
                                  <Label>Allow Color Choice</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <Switch
                                    checked={item.customizationOptions.allowSizeChoice}
                                    onCheckedChange={(checked) => updateComboItemCustomization(index, 'allowSizeChoice', checked)}
                                  />
                                  <Label>Allow Size Choice</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <Switch
                                    checked={item.customizationOptions.allowQuantity}
                                    onCheckedChange={(checked) => updateComboItemCustomization(index, 'allowQuantity', checked)}
                                  />
                                  <Label>Allow Quantity</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <Switch
                                    checked={item.customizationOptions.allowPhotoUpload}
                                    onCheckedChange={(checked) => updateComboItemCustomization(index, 'allowPhotoUpload', checked)}
                                  />
                                  <Label>Allow Photo Upload</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <Switch
                                    checked={item.customizationOptions.allowCustomText}
                                    onCheckedChange={(checked) => updateComboItemCustomization(index, 'allowCustomText', checked)}
                                  />
                                  <Label>Allow Custom Text</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <Switch
                                    checked={item.customizationOptions.allowAddons}
                                    onCheckedChange={(checked) => updateComboItemCustomization(index, 'allowAddons', checked)}
                                  />
                                  <Label>Allow Add-ons</Label>
                                </div>
                              </div>

                              {/* Conditional fields for existing items */}
                              {item.customizationOptions.allowMessage && (
                                <div className="space-y-2">
                                  <Label>Message Label</Label>
                                  <Input
                                    value={item.customizationOptions.messageLabel}
                                    onChange={(e) => updateComboItemCustomization(index, 'messageLabel', e.target.value)}
                                    placeholder="Message label"
                                  />
                                </div>
                              )}

                              {item.customizationOptions.allowColorChoice && (
                                <div className="space-y-2">
                                  <Label>Color Options</Label>
                                  <div className="flex space-x-2">
                                    <Input
                                      value={newColorOption}
                                      onChange={(e) => setNewColorOption(e.target.value)}
                                      placeholder="Add color option"
                                    />
                                    <Button type="button" onClick={() => addColorOption(index)} size="sm">
                                      <Plus className="h-4 w-4" />
                                    </Button>
                                  </div>
                                  {item.customizationOptions.colorOptions.length > 0 && (
                                    <div className="flex flex-wrap gap-2">
                                      {item.customizationOptions.colorOptions.map((color, colorIndex) => (
                                        <Badge key={colorIndex} variant="outline" className="flex items-center gap-1">
                                          {color}
                                          <X
                                            className="h-3 w-3 cursor-pointer"
                                            onClick={() => removeColorOption(index, colorIndex)}
                                          />
                                        </Badge>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              )}

                              {item.customizationOptions.allowSizeChoice && (
                                <div className="space-y-2">
                                  <Label>Size Options</Label>
                                  <div className="flex space-x-2">
                                    <Input
                                      value={newSizeOption}
                                      onChange={(e) => setNewSizeOption(e.target.value)}
                                      placeholder="Add size option"
                                    />
                                    <Button type="button" onClick={() => addSizeOption(index)} size="sm">
                                      <Plus className="h-4 w-4" />
                                    </Button>
                                  </div>
                                  {item.customizationOptions.sizeOptions.length > 0 && (
                                    <div className="flex flex-wrap gap-2">
                                      {item.customizationOptions.sizeOptions.map((size, sizeIndex) => (
                                        <Badge key={sizeIndex} variant="outline" className="flex items-center gap-1">
                                          {size}
                                          <X
                                            className="h-3 w-3 cursor-pointer"
                                            onClick={() => removeSizeOption(index, sizeIndex)}
                                          />
                                        </Badge>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              )}

                              {item.customizationOptions.allowQuantity && (
                                <div className="space-y-2">
                                  <Label>Maximum Quantity</Label>
                                  <Input
                                    type="number"
                                    value={item.customizationOptions.maxQuantity}
                                    onChange={(e) => updateComboItemCustomization(index, 'maxQuantity', parseInt(e.target.value) || 1)}
                                    min="1"
                                    max="10"
                                  />
                                </div>
                              )}

                              {item.customizationOptions.allowCustomText && (
                                <div className="space-y-2">
                                  <Label>Custom Text Label</Label>
                                  <Input
                                    value={item.customizationOptions.customTextLabel}
                                    onChange={(e) => updateComboItemCustomization(index, 'customTextLabel', e.target.value)}
                                    placeholder="Custom text label"
                                  />
                                </div>
                              )}

                              {item.customizationOptions.allowAddons && (
                                <div className="space-y-2">
                                  <Label>Add-on Options</Label>
                                  <div className="flex space-x-2">
                                    <Input
                                      value={newAddonOption}
                                      onChange={(e) => setNewAddonOption(e.target.value)}
                                      placeholder="Add add-on option"
                                    />
                                    <Button type="button" onClick={() => addAddonOption(index)} size="sm">
                                      <Plus className="h-4 w-4" />
                                    </Button>
                                  </div>
                                  {item.customizationOptions.addonOptions.length > 0 && (
                                    <div className="flex flex-wrap gap-2">
                                      {item.customizationOptions.addonOptions.map((addon, addonIndex) => (
                                        <Badge key={addonIndex} variant="outline" className="flex items-center gap-1">
                                          {addon}
                                          <X
                                            className="h-3 w-3 cursor-pointer"
                                            onClick={() => removeAddonOption(index, addonIndex)}
                                          />
                                        </Badge>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              )}

                              {/* Pricing Variants for Existing Items */}
                              <div className="space-y-4 rounded-lg border border-orange-200 bg-orange-50 p-4">
                                <div className="flex items-center space-x-2">
                                  <Switch
                                    checked={item.customizationOptions.allowVariants || false}
                                    onCheckedChange={(checked) => updateComboItemCustomization(index, 'allowVariants', checked)}
                                  />
                                  <Label className="font-medium text-orange-800">Enable Pricing Variants</Label>
                                </div>
                                
                                {item.customizationOptions.allowVariants && (
                                  <div className="space-y-4">
                                    <div className="space-y-2">
                                      <Label>Variant Label</Label>
                                      <Input
                                        value={item.customizationOptions.variantLabel || "Size"}
                                        onChange={(e) => updateComboItemCustomization(index, 'variantLabel', e.target.value)}
                                        placeholder="e.g., Size, Weight, Type"
                                      />
                                    </div>
                                    
                                    <div className="space-y-2">
                                      <Label>Add Variant</Label>
                                      <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
                                        <Input
                                          value={newVariant.name}
                                          onChange={(e) => setNewVariant(prev => ({ ...prev, name: e.target.value }))}
                                          placeholder="e.g., 1kg, Large, Premium"
                                        />
                                        <Input
                                          type="number"
                                          value={newVariant.price}
                                          onChange={(e) => setNewVariant(prev => ({ ...prev, price: Number(e.target.value) }))}
                                          placeholder="Price"
                                          min="0"
                                          step="0.01"
                                        />
                                        <Input
                                          value={newVariant.description}
                                          onChange={(e) => setNewVariant(prev => ({ ...prev, description: e.target.value }))}
                                          placeholder="Description (optional)"
                                        />
                                      </div>
                                      <Button type="button" onClick={() => addVariant(index)} size="sm" className="bg-orange-600 hover:bg-orange-700">
                                        <Plus className="h-4 w-4" />
                                        Add Variant
                                      </Button>
                                    </div>
                                    
                                    {item.customizationOptions.variants && item.customizationOptions.variants.length > 0 && (
                                      <div className="space-y-2">
                                        <Label>Current Variants</Label>
                                        <div className="space-y-2">
                                          {item.customizationOptions.variants.map((variant, variantIndex) => (
                                            <div key={variantIndex} className="flex items-center justify-between rounded-lg border border-orange-200 bg-white p-3">
                                              <div className="flex-1">
                                                <div className="font-medium">{variant.name}</div>
                                                <div className="text-sm text-gray-600">₹{variant.price}</div>
                                                {variant.description && (
                                                  <div className="text-xs text-gray-500">{variant.description}</div>
                                                )}
                                              </div>
                                              <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => removeVariant(index, variantIndex)}
                                              >
                                                <X className="h-4 w-4" />
                                              </Button>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeComboItem(index)}
                            className="text-red-500 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Real-time Pricing Breakdown */}
              {formData.category === "combos" && (formData.comboItems || []).length > 0 && (
                <div className="space-y-4 rounded-lg border border-green-200 bg-green-50 p-4">
                  <h4 className="text-lg font-semibold text-green-800 flex items-center gap-2">
                    <IndianRupee className="h-5 w-5" />
                    Combo Pricing Breakdown
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Base Price:</span>
                      <span className="font-medium">₹{formData.price}</span>
                    </div>
                    {(formData.comboItems || []).map((item, index) => (
                      <div key={index} className="flex justify-between">
                        <span className="text-gray-600">+ {item.name} (Qty: {item.quantity}):</span>
                        <span className="font-medium">₹{item.price * item.quantity}</span>
                      </div>
                    ))}
                    <Separator />
                    <div className="flex justify-between text-lg font-bold text-green-800">
                      <span>Total Combo Price:</span>
                      <span>₹{comboTotalPrice}</span>
                    </div>
                    <p className="text-xs text-green-600 mt-2">
                      💡 This price will be automatically updated as you add or modify combo items
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Sticky Floating Save Bar */}
        <div className="sticky bottom-4 z-40 rounded-2xl border border-slate-800/80 bg-slate-950/90 p-4 shadow-2xl backdrop-blur-xl transition-all">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-white">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-md shrink-0">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-sm font-bold text-white">
                  {isEditMode ? `Editing: ${formData.title || 'Product'}` : 'New Product Registration'}
                </p>
                <p className="text-xs text-slate-400">
                  {isUploading ? 'Uploading media assets...' : 'Ensure all mandatory fields marked with * are filled before publishing.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate(getProductsListRoute())}
                className="h-11 px-5 rounded-xl border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white text-xs font-semibold"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isLoading || isUploading}
                className="h-11 px-7 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:via-purple-600 hover:to-pink-600 text-white font-extrabold text-xs gap-2 shadow-lg shadow-purple-500/25 transition-all transform hover:scale-[1.02]"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {isEditMode ? 'Updating Product...' : 'Publishing Product...'}
                  </>
                ) : (
                  <>
                    <Wand2 className="h-4 w-4" />
                    {isEditMode ? 'Update Product' : 'Create & Publish Product'}
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>

      </form>
    </div>
  );
};

export default ProductForm;
