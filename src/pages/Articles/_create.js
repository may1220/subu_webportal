import {
  Autocomplete,
  Box,
  FormGroup,
  FormHelperText,
  FormLabel,
  InputLabel,
  TextField,
  Button,
  Typography,
  Paper,
  IconButton,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import {
  LoadingButton,
  ResizableImageUploader,
  SessionBox,
  SessionBoxHeader,
  StyledIconButton,
  TYDatePicker,
  TimePicker
} from "../../components";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Close, CloudUploadOutlined, PeopleAltOutlined } from "@mui/icons-material";
import { Controller, useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import Switcher from "../../components/Switch/Switcher";
import { useArticle, useMetaData, useThemeSetting, useUser } from "../../features";
import { useNoti } from "../../providers";
import { useDispatch } from "react-redux";
import { submittingCancel, submitDataFail } from "../../features/articles/_reducers";
import ReactQuillCustom from "../../components/Quill/_reactQuill";
import ImageResizerDialog from "../../components/Inputs/ResizableImageUploader/ImageResizerDialog";
import imageCompression from 'browser-image-compression';
import ButtonGroup from '@mui/material/ButtonGroup';
import dayjs from "dayjs";
import { getEncodedURL } from "../../utils/imgUrl";

const schema = yup.object().shape({
  title: yup.string().required("Article Title is required"),
  content: yup
    .string()
    .required("Please enter your article content"),
  relatedProducts: yup.array().of(yup.mixed()).notRequired(),
  category: yup
    .array()
    .required()
    .min(1, "Please select at least one category"),
  for_all_region: yup.boolean(),
  promoted: yup.boolean(),
  related_regions: yup.array().notRequired(),
  is_publish: yup.boolean(),
  reading_time: yup.string()
    .required("Please put your estimated reading time")
    .matches(/^[1-9]\d*$/, 'Reading time must be a least 1 minute')
    .min(1, 'Please put at least 1 min'),
  bannerUrl: yup
    .mixed()
    .required("Please upload a banner image"),
  schedule: yup.boolean()
});

/**
 * 
 * @param {Number} maxWidth -to define the maximum width
 * @param {Number} maxHeight -to define the maximum height
 * @param {String} src - src of the image
 * @returns 
 */
const ImageContainer = ({ maxWidth, maxHeight, onClick, ...props }) => {
  return (
    <Box
      component={Paper}
      elevation={1}
      sx={{
        position: "relative",
        border: 1,
        borderColor: props.theme === 'dark' ? "#575757" : "lightgray",
      }}
    >
      <img
        src={props?.src}
        width={maxWidth}
        height={maxHeight}
        style={{
          objectFit: "cover",
          objectPosition: "center",
        }}
      />
      <Box
        sx={{
          position: "absolute",
          top: -16,
          right: -4,
        }}
      >
        <IconButton
          sx={{
            borderRadius: "50%",
            bgcolor: props.theme === 'dark' ? "#575757" : "lightgray",
            "&:hover": {
              bgcolor: props.theme === 'dark' ? "#575757" : "lightgray",
            },
            p: "0.1px",
          }}
          label="Close"
          onClick={onClick}
        >
          <Close fontSize="small" sx={{ color: "white" }} />
        </IconButton>
      </Box>
    </Box>
  );
};


const DateField = ({ control, name, label, error, errorMsg }) => {
  return (
        <Controller
              name={name}
              control={control}
              render={({ field: { onChange, onBlur, value } }) => (
                    <TYDatePicker
                          fullWidth={true}
                          label={label}
                          value={value}
                          setDate={(date) => onChange(date)}
                          onBlur={onBlur}
                          error={error}
                          errorMsg={errorMsg}
                    />
              )}
        />
  );
}



const ArticleCreatePage = () => {
  const navigate = useNavigate();
  const { hasPermission } = useUser()
  const [previewRelatedProducts, setPreviewRelatedProducts] = useState([]);
  const [relatedImageFiles, setRelatedImageFiles] = useState([]);
  const [deletedRelatedProducts, setDeletedRelatedProducts] = useState([]);
  const [previewBannerUrl, setPreviewBannerUrl] = useState(null);
  const [resizer, setResizer] = useState({ open: false, file: null });

  const { isSubmitLoading, 
    uploadArticleImage, 
    createArticle,
     getArticleByFilter, 
     updateArtcle, 
     refreshDialogState, getArticleDetail } = useArticle();
  const { mode: theme } = useThemeSetting();
  const { state: { mode } } = useLocation();
  const { article_id } = useParams();
  const { showNoti } = useNoti();
  const dispatch = useDispatch();
  const { articleCategories, regionMeta } = useMetaData();
  const [data, setData] = useState(null);
  
  const dataSchema = {
    title: data ? data.title : '',
    content: data ? data.content : '',
    relatedProducts: data ? data.related_products : [],
    category:  data && data?.category ? convertArray2Object(data.category, labelExtractor) : [],
    for_all_region: data ? data.for_all_region : false,
    promoted: data ? data.promoted : false,
    related_regions: data && data.related_regions ? convertArray2Object(data.related_regions, labelExtractor): [],
    is_publish: data ? data.is_publish : false,
    reading_time: data ? data.reading_time : '',
    bannerUrl: data ? data.banner_image_path : '',
    schedule: data ? data.schedule : false ,
    schedule_date: data ? data.schedule_date : '',
    schedule_time: data ? data.schedule_time : '',
  };

  const {
    control,
    handleSubmit,
    setError,
    clearErrors,
    setValue,
    formState: { errors, isDirty },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: dataSchema,
    values: dataSchema
  });

  const maxSizeInBytes = 1 * 1024 * 1024; // 5MB

  // const onArticleContentChange = useCallback((content) => {
  //   setValue("content", content, {
  //     shouldDirty: true,
  //     shouldValidate: true,
  //   });
  // },[])


  async function handleRecommendImageChange(v) {
    try {
      const { url, file } = v;

      clearErrors('relatedProducts');

      const options = {
        maxSizeMB: 1,
        maxWidthOrHeight: 512,
        useWebWorker: true,
      }
      const compressImage = await imageCompression(file, options);

      if (compressImage && (compressImage.size / 8) > maxSizeInBytes) {
        setError('relatedProducts', { message: 'File size exceeds the limit (5MB)' });
      } else if (!url && !compressImage) {
        setError('relatedProducts', { message: 'Please select your image again.' });
      } else {

        if (url) {
          setPreviewRelatedProducts(prevImages => [...prevImages, url]);
        }
        if (compressImage) {
          setRelatedImageFiles(prev => {
            const updatedFiles = [...prev, compressImage];
            setValue("relatedProducts", updatedFiles, { shouldDirty: true });
            return updatedFiles;
          });
        }
      }
    } catch (err) {
      const errors = {};
      errors.data = err?.response?.data?.errors?.data;
      dispatch(submitDataFail(err.response.data.errors.message ?? "Uploading image failed!"));
      return Promise.reject(errors);
    }
  }

  function handleOnCropped(v) {
    if (v && v.file) {
      handleRecommendImageChange(v)
    }
  }

  const handleRecomandImageDelete = (img) => {
    const indexToDelete = previewRelatedProducts.indexOf(img);
    if (indexToDelete > -1) {
      const updatedFiles = [...relatedImageFiles];
      updatedFiles.splice(indexToDelete, 1);
      setRelatedImageFiles(updatedFiles);
      setValue('relatedProducts', updatedFiles, { shouldDirty: true })
    }

    const filteredRelatedProducts = previewRelatedProducts.filter(relatedImage => relatedImage !== img);
    setPreviewRelatedProducts(filteredRelatedProducts);

    const deletedProduct = data?.related_products?.find(product => product === img);
    if (deletedProduct) {
      setDeletedRelatedProducts([...deletedRelatedProducts, deletedProduct]);
    }
  };

  const handleCloseResizer = () => {
    return setResizer(prev => ({ ...prev, open: false }))
  }

  function labelExtractor(item) { return item?.name || item?.mm_name }

  function convertArray2Object(data, labelExtractor) {
    let here = data?.map(item => ({
      id: item._id,
      label: labelExtractor(item),
      mimu_code: item?.mimu_code
    })) || [];
    return here;
  }


  const handleOnBannerImageChange = async (val) => {
    try {
      const options = {
        maxSizeMB: 1,
        maxWidthOrHeight: 1024,
        useWebWorker: true,
      }
      const compressImage = await imageCompression(val, options);

      if (compressImage && (compressImage?.size / 8) > maxSizeInBytes) {
        setError("bannerUrl", {
          message: "File size exceeds the limit (5MB)",
          type: "custom",
        });
      } else {
        setValue("bannerUrl", compressImage, { shouldDirty: true });
        clearErrors("bannerUrl")
      }
    } catch (err) {
      const errors = {};
      errors.data = err?.response?.data?.errors?.data;
      dispatch(submitDataFail(err.response.data.errors.message ?? "Uploading image failed!"));
      return Promise.reject(errors);
    }
  };

  const handleDeleteBannerPreview = () => {
    setPreviewBannerUrl(null);
    setValue("bannerUrl", null, { shouldDirty: true });
  }

  const handleOnCreate = async (data) => {
    let newData = { ...data };

    if (newData.banner_image_path && (newData.banner_image_path instanceof File || newData.banner_image_path instanceof Blob)) {
      const bannerUploadData = { type: "banner", file: newData.banner_image_path };
      const bannerData = new FormData();
      bannerData.append("type", bannerUploadData.type);
      bannerData.append("file", bannerUploadData.file);

      await uploadArticleImage(bannerData).then(article => {
        newData.banner_image_path = article?.image_key;
      });
    }

    if (newData.related_products && newData.related_products.length > 0) {
      let arr = [];
      for (let i = 0; i < newData.related_products?.length; i++) {
        let product = newData.related_products[i];
        if (product instanceof File || product instanceof Blob) {
          const relatedData = new FormData();
          relatedData.append("type", 'related_products');
          relatedData.append("file", product);
          await uploadArticleImage(relatedData)
            .then(relatedProductImage => (arr.push(relatedProductImage?.image_key)));
        }
      }

      if (arr.length > 0) {
        newData.related_products = newData.related_products.filter(image => typeof image !== 'object' && !(image instanceof Blob));
        newData.related_products = [...newData.related_products, ...arr];
      }
    }

    if (newData.category && newData.category.length > 0) {
      newData.category = JSON.stringify(newData.category);
    }

    newData.related_products = newData.related_products && JSON.stringify(newData.related_products)
    newData.related_regions = newData.related_regions && JSON.stringify(newData.related_regions)

    if (!(newData.banner_image_path && newData.category && newData.title && newData.content)) {
      showNoti("Please fill all the fields", "error");
    } else {
      createArticle(newData).then(data => {
        if (data?.message === "success") {
          showNoti("Article created successfully", "success");
          getArticleByFilter();
          navigate('/articles');
        }
      })
    }
  };

  const handleOnEdit = async (data) => {
    let updateData = { ...data };

    if (updateData?.banner_image_path && (updateData.banner_image_path instanceof File || updateData.banner_image_path instanceof Blob)) {
      const bannerUploadData = { type: "banner", file: updateData.banner_image_path };
      const bannerData = new FormData();
      bannerData.append("type", bannerUploadData.type);
      bannerData.append("file", bannerUploadData.file);

      await uploadArticleImage(bannerData).then(article => {
        updateData.banner_image_path = article.image_key;
      });
    }

    if (updateData?.related_products && updateData?.related_products.length > 0) {
      let arr = [];
      for (let i = 0; i < updateData?.related_products.length; i++) {
        let product = updateData?.related_products[i];
        if (product instanceof File || product instanceof Blob) {
          const relatedData = new FormData();
          relatedData.append("type", 'related_products');
          relatedData.append("file", product);
          await uploadArticleImage(relatedData)
            .then(item => {
              arr.push(item.image_key)
            });
        }
      }

      if (arr.length > 0) {
        updateData.related_products = arr;
      } else {
        updateData.related_products = null;
      }
    }

    if (deletedRelatedProducts.length > 0) {
      updateData.deletedRelatedProducts = JSON.stringify(deletedRelatedProducts);
    }

    updateData.category = updateData?.category && updateData.category.length > 0 && JSON.stringify(updateData?.category);
    updateData.related_regions = updateData?.related_regions && updateData.related_regions.length > 0 && JSON.stringify(updateData?.related_regions);
    updateData.related_products = updateData?.related_products && updateData.related_products.length > 0 && JSON.stringify(updateData?.related_products);

    // Add article ID if it's not present
    if (!updateData._id) {
      updateData._id = article_id;
    }

    if (!(updateData?.banner_image_path && updateData?.category && updateData?.title && updateData?.content)) {
      showNoti("Please fill the require fields", "error");
    } else {
      updateArtcle(updateData).then(data => {
        if (data?.message === "success") {
          showNoti("Article updated successfully", "success");
          getArticleByFilter();
          navigate('/articles');
        }
      })
    }
  };

  const handleBackToList = () => {
    dispatch(submittingCancel())
    navigate("/articles");
  };


  const onSubmit = (data) => {

    let article_data = {
      title: data?.title ? data?.title : null,
      content: data?.content ? data?.content : null,
      related_products: data?.relatedProducts ? data?.relatedProducts : null,
      is_publish: data?.is_publish ? data?.is_publish : false,
      category: data?.category ? data?.category?.map((item) => item.id) : null,
      banner_image_path: data?.bannerUrl ? data?.bannerUrl : null,
      promoted: data?.promoted ? data?.promoted : false,
      for_all_region: data?.for_all_region ? data?.for_all_region : false,
      reading_time: data?.reading_time ? data?.reading_time : 1,
      related_regions: data?.related_regions
        ? data?.related_regions?.map((item) => item.id)
        : null,
      schedule: data?.schedule ? data?.schedule : false,
      schedule_date: data?.schedule_date ? dayjs(data?.schedule_date).toISOString() : null,
      schedule_time: data?.schedule_time ? dayjs(data?.schedule_time).toISOString() : null,
    };

    if (mode === "create" && hasPermission("createArticle")) {
      handleOnCreate(article_data);
    } else if (mode === "edit" && hasPermission("editArticle")) {
      handleOnEdit(article_data);
    } else {
      handleBackToList();
    }
  };

  const renderRelatedProducts = (array) => {
    return array.map(item =>  getEncodedURL(item, 200, 200) || null)
  }
  
  useEffect(() => {
    refreshDialogState();

    getArticleDetail(article_id).then(data => {
      setData(data);

      setPreviewBannerUrl(getEncodedURL(data?.banner_image_path, 300, 200) || null)
      setPreviewRelatedProducts(
        data?.related_products ? 
          data?.related_products.map(img => getEncodedURL(img)) : []
      );
      setRelatedImageFiles(renderRelatedProducts(data?.related_products || []));

      setValue('content', data?.content, { shouldDirty: true, shouldValidate: true })
    }).catch(() => {})
  }, []);

  const [activeButton, setActiveButton] = useState(null);

  useEffect(() => {
    if (data?.is_publish) {
      setActiveButton('publish');
    } else if (data?.schedule) {
      setActiveButton('schedule');
    } else {
      setActiveButton('draft');
    }
  }, [data]);

  

  const handleButtonClick = (button) => {
    setActiveButton(button);
    // setValue("schedule", true);

    if (button === "publish") {
      setValue("is_publish", true);
      setValue("schedule", false);
    } else if (button === "draft") {
      setValue("is_publish", false);
      setValue("schedule", false);
    }else{
      setValue("schedule", true);
    }
  };

  const getButtonStyle = (button) => ({
    backgroundColor: activeButton === button ? '#604031' : 'transparent',
    color: activeButton === button ? 'white' : 'black',
    height: '40px',
  });

  const handleLogClick = () => {
    navigate(`/articles/${article_id}/logs`);
  }

  return (
    <Box sx={{ pb: 16 }}>
      <SessionBox>
        <SessionBoxHeader>
          <Typography variant="h2">
            {mode === "create" ? "Create Article" : "Article Detail"}
          </Typography>
          <Box>
            {hasPermission('viewAnalyticsLogs') && (
              <StyledIconButton label="Logs" onClick={handleLogClick}>
                <PeopleAltOutlined />
              </StyledIconButton>
            )}
            <StyledIconButton label="Close" onClick={() => navigate(-1)}>
              <Close />
            </StyledIconButton>
          </Box>
        </SessionBoxHeader>

        <Box>
          <form>
            <Box
              minWidth={"100%"}
              sx={{ borderBottom: 1, borderColor: theme === "dark" ? "#575757" : "lightgray", mb: 7 }}
            >
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "3fr 1fr",
                  gridGap: 0,
                  minWidth: "100%",
                }}
              >
                {/* ARITCLE LEFT SIDE */}
                <Box sx={{ py: 6, px: 8 }}>
                  <Controller
                    name="title"
                    control={control}
                    defaultValue={''}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label="Title"
                        variant="outlined"
                        size="small"
                        onChange={(e) =>
                          field.onChange(e)
                        }
                        error={Boolean(errors.title)}
                        helperText={errors.title?.message || ""}
                      />
                    )}
                  />

                  {/* content with react-quill */}
                  <FormGroup sx={{ display: "flex", gap: 1 }}>
                    <FormLabel>Content</FormLabel>
                    <Controller
                      name="content"
                      control={control}
                      render={({ field }) => (
                        <ReactQuillCustom props={{ ...field }} handler={(e) => field.onChange(e)} initialValue={field.value} showColorBtn={true} showImageBtn={true} showFontSize={true} showVideoBtn={true} />
                      )}
                    />
                    <FormHelperText sx={{ color: "#FF0000" }}>
                      {errors.content?.message || ""}
                    </FormHelperText>
                  </FormGroup>

                  {/* Related products images container */}
                  <Box
                    sx={{ display: "flex", flexWrap: "wrap", mt: 6, gap: 4 }}
                  >
                    <ImageResizerDialog
                      isOpen={resizer.open}
                      file={resizer.file}
                      aspect={1 / 1}
                      handleClose={() => handleCloseResizer()}
                      croppedImage={handleOnCropped}
                    />

                    <React.Fragment>
                      {previewRelatedProducts.length > 0 &&
                        previewRelatedProducts?.map((image) => (
                          <ImageContainer
                            maxHeight={150}
                            maxWidth={120}
                            key={image}
                            src={image}
                            theme={theme}
                            onClick={() => handleRecomandImageDelete(image)}
                          />
                        ))}
                    </React.Fragment>

                    {previewRelatedProducts.length < 3 && (
                      <Controller
                        name="relatedProducts"
                        control={control}
                        render={({ field: { onChange } }) => (
                          <Box
                            component={"label"}
                            htmlFor="relatedProducts"
                            sx={{
                              height: 150,
                              width: 120,
                              border: 1,
                              borderStyle: "dashed",
                              borderRadius: "5px",
                              display: "flex",
                              justifyContent: "center",
                              alignItems: "center",
                              flexDirection: "column",
                              cursor: "pointer",
                              color: "#A7A7A7",
                              backgroundColor: theme === "dark" ? "#57575788" : "#F2F2F2",
                              "&:hover": {
                                backgroundColor: theme === "dark" ? "#575757" : "#F2F2F288",
                              },
                            }}
                          >
                            <input
                              type="file"
                              id="relatedProducts"
                              accept=".jpg,.png,.jpeg"
                              style={{ display: "none" }}
                              name="relatedProducts"
                              onChange={(e) => {
                                onChange(e);
                                const file = e.target.files[0];
                                if (file) {
                                  setValue("relatedProducts", [...e.target.files]);
                                  setResizer({ file, open: true });
                                }
                              }}
                            />
                            <CloudUploadOutlined fontSize="large" />
                            <Typography color={"#A7A7A7"}>Add Photo</Typography>
                          </Box>
                        )}
                      />
                    )}
                  </Box>
                  <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                    <Typography color={'red'}>{errors.relatedProducts?.message && 'Look like your image size is too large'}</Typography>
                    <Typography>{previewRelatedProducts.length}/3</Typography>
                  </Box>
                </Box>

                {/* Right Side */}
                <Box sx={{ px: 8, borderLeft: 1, borderColor: theme === 'dark' ? "#575757" : "lightgray" }}>
                  <Box
                    sx={{
                      py: 6,
                      display: "flex",
                      flexDirection: "column",
                      gap: 2,
                    }}
                  >
                    {/* <Switcher name="is_publish" control={control} label="Published/Unpublished?" /> */}
                      <Controller
                        name="postStatus"
                        control={control}
                        defaultValue=""
                        render={({ field }) => (
                            <ButtonGroup variant="outlined" aria-label="Basic button group">
                              <Button
                                style={getButtonStyle('publish')}
                                onClick={() => {handleButtonClick('publish');  field.onChange('publish')}}
                              >
                                Publish
                              </Button>
                              <Button
                                style={getButtonStyle('schedule')}
                                onClick={() => {handleButtonClick('schedule'); field.onChange('schedule');}}
                              >
                                Schedule Post
                              </Button>
                              <Button
                                style={getButtonStyle('draft')}
                                onClick={() => {handleButtonClick('draft'); field.onChange('draft');}}
                              >
                                Draft
                              </Button>
                            </ButtonGroup>
                        )}
                       />

                    {activeButton === 'schedule' && (
                      <Box sx={{ width: '100%', display: 'flex', flexDirection: 'row', justifyContent: 'space-between', gap: '10px', marginTop: '20px' }}>
                        <DateField
                          name='schedule_date'
                          control={control}
                          label='Date'
                          error={!!errors?.schedule_date}
                          errorMsg={errors?.schedule_date?.message}
                        />
                        <TimePicker
                          name='schedule_time'
                          placeholder='Please choose time.'
                          control={control}
                          label='Time'
                          errmsg={errors.schedule_time?.message}
                        />
                      </Box>
                    )}

                    <Controller
                      control={control}
                      name="category"
                      autoComplete='off'
                      render={({ field }) => (
                        <Autocomplete
                          {...field}
                          multiple
                          size="small"
                          options={articleCategories?.map(cat => ({id: cat.id, label: cat.label}))}
                          // readOnly={disable}
                          getOptionLabel={(option) => option.label ?? ''}
                          isOptionEqualToValue={(option, value) => option.label === value.label}
                          onChange={(e, value) => {
                            value ? field.onChange(value) : field.onChange(null);
                          }}
                          renderInput={(params) => (
                            <TextField
                              margin='none'
                              autoComplete='nothing'
                              {...params}
                              size='small'
                              label="Category"
                              error={!!errors.category}
                              helperText={errors?.category?.message}
                            />
                          )}
                        />
                      )}
                    />
                    {/* BANNER UPLOAD */}
                    <Box
                      sx={{ borderBottom: 1, borderColor: theme === "dark" ? "#575757" : "lightgray", pb: 3 }}
                    >
                      <InputLabel sx={{ fontWeight: 700, fontSize: 20 }}>
                        Upload Banner
                      </InputLabel>

                      <ResizableImageUploader
                        url={previewBannerUrl ? previewBannerUrl : null}
                        onChange={(val) => handleOnBannerImageChange(val)}
                        height={150}
                        acpect={2 / 1}
                        handleDelete={handleDeleteBannerPreview}
                      />
                      <FormHelperText sx={{ color: "#FF0000", mt: 1 }}>
                        {errors?.bannerUrl?.message || ""}
                      </FormHelperText>
                    </Box>

                    <Switcher name="promoted" control={control} label="Is Promote Content?" />

                    <Switcher name="for_all_region" control={control} label="Is for all Region?" />

                    <Controller
                      control={control}
                      name="related_regions"
                      autoComplete='off'
                      render={({ field }) => (
                        <Autocomplete
                          {...field}
                          multiple
                          size="small"
                          options={regionMeta?.map(region => ({ id: region.id, label: region.label }))}
                          // readOnly={disable}
                          getOptionLabel={(option) => option.label ?? ''}
                          isOptionEqualToValue={(option, value) => option.label === value.label}
                          onChange={(e, value) => {
                            value ? field.onChange(value) : field.onChange(null);
                          }}
                          renderInput={(params) => (
                            <TextField
                              margin='none'
                              autoComplete='nothing'
                              {...params}
                              size='small'
                              label="Related Region"
                              error={Boolean(errors?.related_regions?.message)}
                              helperText={errors?.related_regions?.message}
                            />
                          )}
                        />
                      )}
                    />

                    <Controller
                      name="reading_time"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          label="Reading Time (In Minutes)"
                          type="number"
                          error={Boolean(errors.reading_time?.message || "")}
                          helperText={errors.reading_time?.message || ""}
                          onChange={(e) => field.onChange(e)}
                          size="small"
                        />
                      )}
                    />
                  </Box>
                </Box>

              </Box>
            </Box>

            {/* Button Container */}
            <Box width={"100%"}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "end",
                  alignItems: "center",
                  gap: 4,
                  px: 16,
                  py: 4,
                }}
              >
                <Button onClick={handleBackToList} variant="outlined" color="primary">
                  Cancel
                </Button>

                <LoadingButton
                  isLoading={isSubmitLoading}
                  label={mode === "create" ? "Create" : "Update"}
                  onClick={handleSubmit(onSubmit)}
                  loadingIconSize={20}
                  disabled={!hasPermission('createArticle') || !hasPermission("editArticle") || !isDirty && errors}
                />
              </Box>
            </Box>
          </form>
        </Box>
      </SessionBox>
    </Box>
  );
};

export default ArticleCreatePage;
