import React, { useCallback, useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
    Dropdown, FormBox, LoadingButton,
    Quill, Switcher, TextBox, StyledIconButton
} from "../../components";
import {
    Box, Button, Divider, FormGroup,
    FormHelperText, FormLabel, InputAdornment,
    Typography, TextField,
    styled,
    Autocomplete,
    FormControlLabel,
    Switch
} from "@mui/material";
import { useMetaData, useProductCatalog, useProductCategory, useUser } from "../../features";
import AddIcon from '@mui/icons-material/Add';
import { PeopleAltOutlined } from '@mui/icons-material';
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import ImageGalleryUploader from "../../components/Inputs/AddableMultiImageSlot/ImageGalleryUploader";
import CreateProductCategoryDialog from "../Category/_createDialog";
import { useLocation, useNavigate } from "react-router-dom";
import ROUTES from "../../configs/_routes";
import { useConfirmDialog } from "../../providers";
import { productUnits } from "../../configs/_productUnits";

const schema = yup.object().shape({
    product_name: yup.string().required("Product name is required"),
    manufacture: yup.string().required("Brand name is required"),
    description: yup
        .string()
        .required("Description is required"),
    category: yup.string().required("Please select category"),
    unit: yup.string().required("Unit is required"),
    stock_available: yup.boolean(),
    track_stock: yup.boolean(),
    instock: yup.string().required("Instock amount is required"),
    low_stock: yup.string().required("Low stock amount is required"),
    product_images: yup.array().of(yup.mixed()),
    clusters: yup.array().of(
        yup.object().shape({
          price: yup
            .number()
            .transform((value, originalValue) =>
              typeof originalValue === "string" && originalValue.trim() === ""
                ? undefined
                : value
            )
            .required("Price is required"),
          cost: yup
            .number()
            .transform((value, originalValue) =>
              typeof originalValue === "string" && originalValue.trim() === ""
                ? undefined
                : value
            )
            .required("Cost is required"),
          discount_percent: yup
            .number()
            .transform((value, originalValue) =>
              typeof originalValue === "string" && originalValue.trim() === ""
                ? undefined
                : value
            )
            .when("is_discounted", {
              is: true,
              then: (schema) => schema.required("Discount Percent is required"),
              otherwise: (schema) => schema.notRequired(),
            }),
          discount_amount: yup
            .number()
            .transform((value, originalValue) =>
              typeof originalValue === "string" && originalValue.trim() === ""
                ? undefined
                : value
            )
            .when("is_discounted", {
              is: true, 
              then: (schema) => schema.required("Discount Amount is required"),
              otherwise: (schema) => schema.notRequired(),
            }),
          is_discounted: yup.boolean(),
        })
      ),
});

const VisuallyHiddenInput = styled('input')({
    clip: 'rect(0 0 0 0)',
    clipPath: 'inset(50%)',
    height: 1,
    overflow: 'hidden',
    position: 'absolute',
    bottom: 0,
    left: 0,
    whiteSpace: 'nowrap',
    width: 1,
});


const CreateProductCatalog = () => {
    const navigate = useNavigate();
    const { hasPermission } = useUser()
    const { showConfirmDialog, ConfirmDialog } = useConfirmDialog();
    const { state: { data, mode } } = useLocation();
    const product_id = data?._id ? data._id : null;
    const {
        createProductCatalog, uploadProductImage, apiAction,
        refreshDialogState, getCatalogCode, deleteProduct,
        getProductDetails, updateProductCatalog,
        dataSubmitting
    } = useProductCatalog();
    const {refreshMetaData, clusters} = useMetaData();
    const { getAllProductCategoryList, productCategory } = useProductCategory();

    const [category, setCategory] = useState(null);
    const [product, setProduct] = useState({});
    const [categoryId, setCategoryId] = useState(null);
    const [catalogCode, setCatalogCode] = useState({ codeNo: '', prefix: '' });
    const [prodImages, setProdImages] = useState([]);
    const [prodImgsUrls, setProdImgsUrls] = useState([]);
    const [dialogProps, setDialogProps] = React.useState({ data: {}, isOpen: false, mode: 'view' });
    const [cluster, setCluster] = useState([]);

    const dataSchema = {
        product_name: product.product_name ? product.product_name : '',
        manufacture: product.manufacture ? product.manufacture : '',
        description: product.description ? product.description : '',
        category: product.category ? product.category : '',
        unit: product.unit ? product.unit : '',
        remark: product.remark ? product.remark : '',
        stock_available: product.stock_available ? product.stock_available : false,
        track_stock: product.track_stock ? product.track_stock : false,
        instock: product.instock ? product.instock : 0,
        low_stock: product.low_stock ? product.low_stock : 0,
        product_images: product.product_images ? product.product_images : [],
        cluster_data: cluster ? cluster : [],
    }
    const {
        control,
        register,
        handleSubmit,
        setValue,
        reset,
        formState: { errors },
        setError,
        watch
    } = useForm({
        resolver: yupResolver(schema),
        defaultValues: dataSchema,
        values: dataSchema,
    });

    const isTrackStock = watch('track_stock');

    const handleCategorySelected = async (category_name) => {
        const category = productCategory?.filter(val => val.mm_name == category_name)[0] ?? null;
        setValue('category', category ? category._id : null, { shouldValidate: false });
        setCategoryId(category?._id)
    }

    const uploadedImagesToS3 = async (images) => {
        let urls = [];
        if (images.length > 0) {
            for (let i = 0; i < images.length; i++) {
                let image = images[i];
                if (image instanceof File || image instanceof Blob) {
                    const formData = new FormData();
                    formData.append('file', images[i]);
                    let img_url = await uploadProductImage(formData)
                    urls.push(img_url);
                    // urls.push("file uploaded")
                } else {
                    urls.push(image);
                    // urls.push("key")
                }
            }
        }

        return urls
    }
    const handleCreateProduct = (data = {}) => {
        let formData = new FormData();
        Object.entries(data).forEach(([key, value]) => {
            formData.append(key, value)
        });
        createProductCatalog(formData).then(() => {
            backTo();
        }).catch(err => {
            if (err.data) {
                Object.entries(err.data).forEach(([fieldName, message]) => {
                    setError(fieldName, { type: 'custom', message });
                })
            }
        })
    }

    const handleEditProduct = (data = {}) => {
        let formData = new FormData();
        Object.entries(data).forEach(([key, value]) => {
            formData.append(key, value)
        });
        updateProductCatalog(formData).then(() => {
            backTo();
        }).catch(err => {
            if (err.data) {
                Object.entries(err.data).forEach(([fieldName, message]) => {
                    setError(fieldName, { type: 'custom', message });
                })
            }
        })
    }

    const getDeletedImageKeys = (newImgs = [], oldImgs = []) => {
        let deleted = [];
        if (oldImgs.length > 0) {
            for (let i = 0; i < oldImgs.length; i++) {
                const o_img = oldImgs[i];
                if (!(newImgs.includes(o_img))) {
                    deleted.push(o_img);
                }
            }
        }
        return deleted;
    };

    const onSubmit = async (data) => {
        const clusterData = data?.clusters;
        if (prodImages.length <= 0) {
            setError('product_images', { type: 'custom', message: 'Please upload atleast one image' });
            return;
        }
        dataSubmitting();
        let uploadedImages = await uploadedImagesToS3(prodImages);
        let submitData = {
            ...data,
            clusters: JSON.stringify(clusterData),
            unit: data?.unit,
            product_images: JSON.stringify(uploadedImages),
            product_code: catalogCode.codeNo && catalogCode.prefix ? catalogCode.prefix + catalogCode.codeNo : null,
        };
        // console.log('submitData', submitData)
        if (mode === 'create') {
            handleCreateProduct(submitData)
        } else if (mode === 'edit') {
            submitData['_id'] = product._id;
            submitData['deletedProductImage'] = JSON.stringify(getDeletedImageKeys(submitData.product_images, product.product_images));
            handleEditProduct(submitData)
        }
    }

    const confirmDeleteCategory = () => {
        showConfirmDialog({
            type: 'warning',
            title: 'Delete Product?',
            description: `Do you want to delete this product - ${product_id}?`,
            handleConfirm: () => deleteProduct(product_id).then(() => {
                navigate(`${ROUTES.CATALOG}`);
            })
        });
    }

    const backTo = () => {
        navigate(`${ROUTES.CATALOG}`);
    };

    useEffect(() => {
        refreshMetaData(["clusters"])
    }, []);

    function combineArrayWithoutDuplicate(metaCluster, clusters) {
        let combined = [];
        for (let i = 0; i < metaCluster?.length; i++) {
            const sameData = clusters.filter(c => c._id === metaCluster[i]._id);

            if (sameData.length > 0) {
                combined.push(sameData[0])
            } else {
                combined.push({
                    _id: metaCluster[i]._id,
                    name: metaCluster[i].name,
                    is_discounted : false,
                })
            }
        }
        return combined;
    }


    useEffect(() => {
        reset();
        refreshDialogState();
        getAllProductCategoryList();

        if (product_id) {
            getProductDetails(product_id)
                .then((details) => {
                    setProduct(details)
                    //cluster
                    const combinedCluster = combineArrayWithoutDuplicate(clusters, details.clusters);
                    setCluster(combinedCluster);
                    setValue('clusters', combinedCluster);

                    // category
                    setCategory({ label: details?.categoryMMName, id: details?.categoryId });
                    setCategoryId(details?.categoryId);
                    // images
                    setImageUrlOnForm(details.product_images, details.product_img_urls);

                    // description
                    setValue("description", details.description, {
                        shouldDirty: true,
                        shouldValidate: true,
                    });
                })
                .catch(err => {
                    console.log(err)
                });
        } else {
            setCluster(combineArrayWithoutDuplicate(clusters, []))
        }
        refreshDialogState();
        getAllProductCategoryList();
        // to get product details
    }, [product_id]);

    const handleChange = (i, e) => {
        const newCluster = [...cluster];
        const { name, value } = e.target;
        const [, index, field] = name.split('.');
    
        if (parseInt(index, 10) === i) {
            // Ensure value is a float
            newCluster[i][field] = parseFloat(value) || 0;
    
            if (field === 'price' || field === 'cost') {
                const price = parseFloat(newCluster[i]['price']) || 0;
                const cost = parseFloat(newCluster[i]['cost']) || 0;
                const margin = cost !== 0 ? (price - cost) / price : 100;
                newCluster[i]['margin'] = parseFloat(margin.toFixed(2));
            }
    
            setCluster(newCluster);
            setValue('clusters', newCluster, { shouldValidate: true });
        }
    };
    
    const handleAmountChange = (i, e) => {
        const newCluster = [...cluster];
        const { name, value } = e.target;
    
        // Parse the name to extract index and field name
        const [, index, field] = name.split('.');
    
        if (parseInt(index, 10) === i) {
            newCluster[i][field] = value;
    
            if (field === 'discount_percent') {
                const percent = parseFloat(newCluster[i]['discount_percent']) || 0;
                const price = parseFloat(newCluster[i]['price']) || 0;
                const amount = (price * percent) / 100;
                newCluster[i]['discount_amount'] = parseFloat(amount.toFixed(2));
            }
    
            setCluster(newCluster);
            setValue('clusters', newCluster, { shouldValidate: true });
        }
    };
    
    const handlePercentChange = (i, e) => {
        const newCluster = [...cluster];
        const { name, value } = e.target;
    
        // Parse the name to extract index and field name
        const [, index, field] = name.split('.');
    
        if (parseInt(index, 10) === i) {
            newCluster[i][field] = value;
    
            if (field === 'discount_amount') {
                const amount = parseFloat(newCluster[i]['discount_amount']) || 0;
                const price = parseFloat(newCluster[i]['price']) || 0;
                const percent = price !== 0 ? (amount / price) * 100 : 0;
                newCluster[i]['discount_percent'] = parseFloat(percent.toFixed(2));
            }
    
            setCluster(newCluster);
            setValue('clusters', newCluster, { shouldValidate: true });
        }
    };
    
    const handleSwitchChange = (i, e) => {
        const newCluster = [...cluster];
        const { name, checked } = e.target;
    
        // Parse the name to extract index and field name
        const [, index, field] = name.split('.');
    
        if (parseInt(index, 10) === i) {
            newCluster[i][field] = checked;
            setCluster(newCluster);
            setValue('clusters', newCluster, { shouldValidate: true });
        }
    };


    useEffect(() => {
        if (categoryId != null) {
            if (mode !== 'edit') {
                getCatalogCode(categoryId).then(data => {
                    const { code_no, prefix } = data;
                    setCatalogCode(prevState => ({ ...prevState, codeNo: code_no, prefix }));
                    setValue('product_prefix', prefix, { shouldValidate: prefix })
                });
                return;
            } else {
                if (categoryId !== product.category) {
                    getCatalogCode(categoryId).then(data => {
                        const { code_no, prefix } = data;
                        setCatalogCode(prevState => ({ ...prevState, codeNo: code_no, prefix }));
                        setValue('product_prefix', prefix, { shouldValidate: prefix })
                    });
                    return;
                } else {

                    const matches = product?.product_code.match(/([A-Za-z]+)([0-9]+)/);
                    const prefix = matches[1] ?? '';
                    const code_number = matches[2] ?? '';
                    setCatalogCode(prevState => ({ ...prevState, codeNo: code_number, prefix }));
                    setValue('product_prefix', prefix, { shouldValidate: prefix });
                    return;
                }
            }
        }
        setCatalogCode(prevState => ({ ...prevState, codeNo: '', prefix: '' }))
        setValue('product_prefix', null, { shouldValidate: false });
    }, [categoryId]);

    const ALPHA_DASH_REGEX = /^[a-zA-Z]/;

    function setImageUrlOnForm(keys = [], urls = []) {
        setProdImages([...keys]);
        setProdImgsUrls([...urls]);
    }

    function handleAddNewImg(e) {
        let img = e.target.files[0];
        let url = URL.createObjectURL(img);
        if (!img) return
        if (!url) return
        setProdImages([...prodImages, img]);
        setProdImgsUrls([...prodImgsUrls, url]);
        setValue('product_images', [...prodImages, img], { shouldValidate: true, shouldDirty: true });
    }

    function handleDeleteProdImg(index) {
        if (index < 0) return
        let files = prodImages;
        files.splice(index, 1);

        let urls = prodImgsUrls;
        urls.splice(index, 1);

        setProdImages([...files]);
        setProdImgsUrls([...urls]);
        setValue('product_images', [...files], { shouldValidate: true, shouldDirty: true });
    }

    const onDescChanges = useCallback((desc) => {
        setValue("description", desc, {
            shouldDirty: true,
            shouldValidate: true,
        });
    }, []);

    const handleCreateCategoryClick = () => {
        setDialogProps(prevState => ({
            ...prevState,
            isOpen: true,
            mode: 'create'
        }));

    }

    const handleCreateCategorySuccess = (data) => {
        setCategory({ label: data?.mm_name, id: data?._id });
        handleCategorySelected(data?.mm_name)
        setValue('category', data ? data._id : null, { shouldValidate: true });
        setCategoryId(data?._id);
    };

    const handleLogClick = () => {
        navigate(`/product-list/${product_id}/logs`);
    }
    
    return (
        <>
            <ConfirmDialog />
            <Box
                sx={{ width: "100%" }}
                component="form"
                noValidate
                autoComplete="off"
            >
                <CreateProductCategoryDialog
                    isOpen={dialogProps.isOpen}
                    mode={dialogProps.mode}
                    handleClose={() => setDialogProps({
                        data: {}, isOpen: false, mode: 'view'
                    })}
                    onCreateSuccess={handleCreateCategorySuccess}
                />
                <FormBox title="Product Infomation">
                    {/* product name */}
                    {hasPermission('viewAnalyticsLogs') && (
                    <StyledIconButton label="Logs" onClick={handleLogClick}>
                        <PeopleAltOutlined />
                    </StyledIconButton>
                    )}
                    <TextBoxField
                        name={'product_name'} control={control} label="Product Name"
                        placeholder='Type product name'
                        errMsg={errors.product_name?.message}
                    />
                    <Box sx={{ display: 'grid', gridTemplateColumns: { sm: '1fr', md: '3fr 1fr' }, gap: '10px' }}>
                        {/* category */}
                        <Dropdown
                            dataSource={productCategory.map(p => p.mm_name)}
                            iniValue={category}
                            placeholder="Select Category"
                            selectedOption={(v) => handleCategorySelected(v)}
                            errMsg={errors.category?.message}
                            noOptionsText={
                                <Button
                                    onMouseDown={handleCreateCategoryClick}
                                    sx={{ m: 0 }}
                                    variant="text"
                                >
                                    <AddIcon sx={{ color: 'primary.main' }} /> Create
                                </Button>
                            }
                        />
                        {/* Hidden for category */}
                        <TextField
                            sx={{ display: 'none' }}
                            inputProps={register('category')}
                        />
                        <Box>
                            {/* product_code */}
                            <TextBox
                                label="Code"
                                sx={{ minWidth: "100%" }}
                                disabled={true}
                                // value={catalogCode.prefix}
                                error={Boolean(errors.product_prefix)}
                                helperText={errors.product_prefix?.message ?? ''}
                                InputLabelProps={{ shrink: true }}
                                inputProps={register('product_prefix')}
                                {
                                ...register('product_prefix', {
                                    required: 'Prefix is required'
                                })
                                }
                                InputProps={{
                                    endAdornment: <InputAdornment position="end">| {catalogCode.codeNo || '0001'}</InputAdornment>,
                                    readOnly: Boolean(catalogCode.prefix)
                                }}
                                onKeyDown={(event) => {
                                    if (!ALPHA_DASH_REGEX.test(event.key)) {
                                        event.preventDefault();
                                    }
                                }}
                            />
                        </Box>
                    </Box>

                    {/* BrandName */}
                    <TextBoxField
                        name={'manufacture'} control={control} label="Brand Name"
                        placeholder='Type Brand name'
                        errMsg={errors.manufacture?.message}
                    />

                    {/* Unit */}
                    <Controller
                        name="unit"
                        control={control}
                        render={({ field }) => (
                            <Autocomplete
                                {...field}
                                size="small"
                                sx={{ minWidth: 200 }}
                                options={productUnits}
                                getOptionLabel={(option) => option.value}
                                value={productUnits.find(option => option.value === field.value) ?? null}
                                onChange={(event, value) => {
                                    field.onChange(value?.value)
                                }}

                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        label={'Unit'}
                                        placeholder={'Please select a unit.'}
                                        error={Boolean(errors.unit?.message)}
                                        helperText={errors.unit?.message}
                                    />
                                )}
                            />
                        )}
                    />

                    {/* Description */}
                    <FormGroup sx={{ display: "flex", gap: 1 }}>
                        <FormLabel>Description</FormLabel>
                            <Quill
                                handler={(desc) => onDescChanges(desc)}
                                initialValue={product?.description || ''}
                                placeholder="Type description (limit 500 characters)"
                                error={Boolean(errors.description)}
                                maxCharacters={5000}
                                onExceedCharacter={() => setError('description',
                                    { type: 'custom', message: `Maximum  characters of '1000' exceeded` })}
                            />
                            <FormHelperText sx={{ color: "#FF0000" }}>
                                {errors.description?.message || ""}
                            </FormHelperText>
                        </FormGroup>

                        <TextBoxField
                            name={'remark'} 
                            control={control} 
                            label="Remark (Internal use Only)"
                            placeholder='Type remark'
                            // errMsg={errors.product_name?.message}
                        />

                    </FormBox>

                    {
                        cluster ? (
                            <FormBox title="Clustered Pricing">
                                {cluster.map((element, index) => {
                                    return (
                                        <Box key={index} sx={{ display: "flex", flexDirection: "row", alignItems: "center" }}>
                                            <Box sx={{ width: "10%" }}>
                                                <Typography variant="subtitle1" sx={{ fontSize: 12 }}>
                                                    {element.name}
                                                </Typography>
                                            </Box>
                                            <Box sx={{ width: "90%", display: "flex", flexDirection: "row", gap: 2 }}>
                                                {/* Hidden fields for _id and name */}
                                                <Controller
                                                    name={`clusters.${index}._id`}
                                                    control={control}
                                                    defaultValue={element._id || ''}
                                                    render={({ field }) => <TextBox {...field} display="none" />}
                                                />
                                                <Controller
                                                    name={`clusters.${index}.name`}
                                                    control={control}
                                                    defaultValue={element.name || ''}
                                                    render={({ field }) => <TextBox {...field} display="none" />}
                                                />

                                                {/* Pricing Field */}
                                                <Controller
                                                    name={`clusters.${index}.price`}
                                                    control={control}
                                                    defaultValue={element.price || ''}
                                                    render={({ field }) => (
                                                        <TextBox
                                                            label="Pricing"
                                                            type="number"
                                                            sx={{ minWidth: 50 }}
                                                            {...field}
                                                            onChange={(e) => {
                                                                field.onChange(e); // Update form state
                                                                handleChange(index, e); // Custom logic
                                                            }}
                                                            error={!!errors?.clusters?.[index]?.price}
                                                            helperText={errors?.clusters?.[index]?.price?.message}
                                                        />
                                                    )}
                                                />

                                                {/* Cost Field */}
                                                <Controller
                                                    name={`clusters.${index}.cost`}
                                                    control={control}
                                                    defaultValue={element.cost || ''}
                                                    render={({ field }) => (
                                                        <TextBox
                                                            label="Cost"
                                                            type="number"
                                                            sx={{ minWidth: 100 }}
                                                            {...field}
                                                            onChange={(e) => {
                                                                field.onChange(e); // Update form state
                                                                handleChange(index, e); // Custom logic
                                                            }}
                                                            error={!!errors?.clusters?.[index]?.cost}
                                                            helperText={errors?.clusters?.[index]?.cost?.message}
                                                        />
                                                    )}
                                                />

                                                {/* Margin Field */}
                                                <Controller
                                                    name={`clusters.${index}.margin`}
                                                    control={control}
                                                    defaultValue={element.margin || ''}
                                                    render={({ field }) => (
                                                        <TextBox
                                                            label="Margin(%)"
                                                            sx={{ minWidth: 50 }}
                                                            readOnly
                                                            disabled
                                                            {...field}
                                                        />
                                                    )}
                                                />

                                                {/* Discount Percent Field */}
                                                <Controller
                                                    name={`clusters.${index}.discount_percent`}
                                                    control={control}
                                                    defaultValue={element.discount_percent || ''}
                                                    render={({ field }) => (
                                                        <TextBox
                                                            label="% of Discount"
                                                            type="number"
                                                            sx={{ minWidth: 50 }}
                                                            {...field}
                                                            onChange={(e) => {
                                                                field.onChange(e); // Update form state
                                                                handleAmountChange(index, e); // Custom logic
                                                            }}
                                                            disabled={!element.is_discounted}
                                                            error={!!errors?.clusters?.[index]?.discount_percent}
                                                            helperText={
                                                                errors?.clusters?.[index]?.discount_percent?.message
                                                            }
                                                        />
                                                    )}
                                                />

                                                {/* Discount Amount Field */}
                                                <Controller
                                                    name={`clusters.${index}.discount_amount`}
                                                    control={control}
                                                    defaultValue={element.discount_amount || ''}
                                                    render={({ field }) => (
                                                        <TextBox
                                                            label="Discount Price"
                                                            type="number"
                                                            sx={{ minWidth: 100 }}
                                                            {...field}
                                                            onChange={(e) => {
                                                                field.onChange(e); // Update form state
                                                                handlePercentChange(index, e); // Custom logic
                                                            }}
                                                            disabled={!element.is_discounted}
                                                            error={!!errors?.clusters?.[index]?.discount_amount}
                                                            helperText={
                                                                errors?.clusters?.[index]?.discount_amount?.message
                                                            }
                                                        />
                                                    )}
                                                />

                                                {/* Is Discount Switch */}
                                                <Box sx={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 2 }}>
                                                    <Typography variant="subtitle1" sx={{ fontSize: 10, textWrap: "nowrap", margin: 0 }}>
                                                        Is Discount?
                                                    </Typography>
                                                    <Controller
                                                        name={`clusters.${index}.is_discounted`}
                                                        control={control}
                                                        defaultValue={element.is_discounted || false}
                                                        render={({ field }) => (
                                                            <FormControlLabel
                                                                sx={{mr: 0, mb: 1}}
                                                                control={
                                                                    <Switch
                                                                        {...field}
                                                                        checked={field.value}
                                                                        onChange={(e) => {
                                                                            field.onChange(e); // Update form state
                                                                            handleSwitchChange(index, e); // Custom logic
                                                                        }}
                                                                    />
                                                                }
                                                                label=""
                                                            />
                                                        )}
                                                    />
                                                </Box>
                                            </Box>
                                        </Box>
                                    );
                                })}
                            </FormBox>
                        ) : null
                    }

                <FormBox title="Inventory">
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        <Typography variant="subtitle1" sx={{ fontSize: 12 }}>Is stock available?</Typography>
                        <Box sx={{ flexGrow: 1 }} />
                        <Switcher name="stock_available" control={control} label="" />
                    </Box>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        <Typography variant="subtitle1" sx={{ fontSize: 12 }}>Track Stock?</Typography>
                        <Box sx={{ flexGrow: 1 }} />
                        <Switcher name="track_stock" control={control} label="" />
                    </Box>
                    {
                        isTrackStock && (
                            <Box
                                sx={{
                                    display: 'grid',
                                    gridTemplateColumns: { sm: '1fr', md: '2fr 2fr' },
                                    gap: 2
                                }}
                            >
                                <TextBoxField
                                    name={'instock'} control={control} label="In Stock"
                                    placeholder='Type instock quantity'
                                    errMsg={errors.instock?.message}
                                />
                                <TextBoxField
                                    name={'low_stock'} control={control} label="Low Stock"
                                    placeholder='Type quantity to get low stock alert'
                                    errMsg={errors.low_stock?.message}
                                />
                            </Box>
                        )
                    }
                </FormBox>

                <FormBox>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        <Typography variant="caption">Product Images</Typography>
                        <Box sx={{ flexGrow: 1 }} />
                        <Button
                            component="label"
                            variant="text"
                        >
                            <AddIcon sx={{ mr: 2 }} />Add new
                            <VisuallyHiddenInput type="file" onChange={(e) => handleAddNewImg(e)} />
                        </Button>
                    </Box>
                    <ImageGalleryUploader
                        imgs={prodImgsUrls}
                        handleOnDelete={handleDeleteProdImg}
                        handleAddNew={(e) => handleAddNewImg(e)}
                        errormessage={errors?.product_images?.message ?? ''}
                    />

                    <Divider sx={{ mt: 2 }} />
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        {
                            mode !== 'create' && (
                                <Button
                                    onClick={confirmDeleteCategory}
                                    variant="outlined" color="error"
                                >
                                    Delete
                                </Button>
                            )
                        }
                        <Box sx={{ flexGrow: 1 }} />
                        <Button onClick={backTo} variant="outlined">Cancel</Button>
                        <LoadingButton
                            isLoading={apiAction.isLoading}
                            label={mode === "create" ? "Create" : "Update"}
                            onClick={handleSubmit(onSubmit)}
                            loadingIconSize={20}
                        />
                    </Box>
                </FormBox>
            </Box>
        </>
    )
}
export default CreateProductCatalog;

/**
 *
 * @param {String} name
 * @param {Function} control
 * @param {String} label
 * @param {String} placeholder
 * @param {String} errMsg
 * @param {Array} inputProps
 * @returns
 */
const TextBoxField = (props) => {
    return (
        <Controller
            name={props.name}
            control={props.control}
            render={({ field: { onChange, value } }) => (
                <TextBox
                    {...props}
                    value={value} onChange={onChange}
                    errMsg={props.errMsg}
                    placeholder={props.placeholder}
                    label={props.label}
                />
            )}
        />
    )
}