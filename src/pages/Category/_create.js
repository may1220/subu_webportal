
import {Box, Button, Typography} from "@mui/material";
import React, {  useEffect } from "react";
import { LoadingButton, SessionBox, TextBox,} from "../../components";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useProductCategory, useThemeSetting, useUser } from "../../features";
import { useConfirmDialog, useNoti } from "../../providers";
import { useDispatch } from "react-redux";
import { submittingCancel } from "../../features/productCategory/_reducers";

const schema = yup.object().shape({
  prefix: yup.string().required("Prefix is required").matches(/^[A-Za-z]+$/, "Prefix can only contain letter"),
  mm_name: yup.string().required("Category mm name is required"),
  en_name: yup.string().required("Category en name is required"),
  sequence_number: yup.string().required("Sequence number is required"),
});



const CreateProductCategory = () => {
  const navigate = useNavigate();
  const {category_id} = useParams();
  const {hasPermission } = useUser()

  const { showConfirmDialog, ConfirmDialog } = useConfirmDialog();
  const { isSubmitLoading, createProductCategory, updateProductCategory, deleteProductCategory, 
    // getRelatedProductList, 
    refreshDialogState} = useProductCategory();

  const {mode : theme} = useThemeSetting();
  const {state: { data, mode } } = useLocation();

  const {showNoti} = useNoti();
  const dispatch = useDispatch();


  // const [relatedProduct, setRelatedProduct] = useState(null);

  const {
    // control,
    register,
    handleSubmit,
    setError,
    // clearErrors,
    // setValue,
    formState: { errors, isDirty },
  } = useForm({
    resolver: yupResolver(schema),
  });


  const backTo = () => {
    dispatch(submittingCancel())
    navigate("/product-categories");
  };

  const handleOnEdit = async (data) => {
    let updateData = { ...data }; 

    if (!updateData._id) {
      updateData._id = category_id;
    }

    updateProductCategory(updateData).then(data => {
      if (data?.message === "success") {
          showNoti("Category updated successfully", "success");
          navigate('/product-categories');
      }
    }) 
  };

  const onSubmit = (data) => {
    let category_data = {
      prefix: data?.prefix ? data?.prefix : null,
      mm_name: data?.mm_name? data?.mm_name : null,
      en_name: data?.en_name ? data?.en_name : null,
      sequence_number : data?.sequence_number ? data?.sequence_number : null,
    };

    if (mode === "create" && hasPermission("createProductCategory")) {
      createProductCategory(data)
      .then(() => {
        backTo();
      })
      .catch((err) => {
        if (err.data) {
          Object.entries(err.data).forEach(([fieldName, message]) => {
            setError(fieldName, { type: "custom", message });
          });
        }
      });
    } else if (mode === "edit" && hasPermission("editProductCategory")) {
      //handleOnEdit(category_data);
      confirmUpdateCategory(category_data);
    } else {
      backTo();
    }
  };

  const confirmDeleteCategory = () => {
    showConfirmDialog({
        type: 'warning',
        title: 'Delete Category?',
        description: `Do you want to delete this categoryId - ${category_id}?`,
        handleConfirm: () => deleteProductCategory(category_id).then(() => {
            showNoti('Category is successfully deleted!', 'success');
            navigate('/product-categories');
        })
    });
  }

  const confirmUpdateCategory = (category_data) => {
    let display_msg = `Warning: Updating this category will effect all products associated with it. `
    display_msg += (data?.linked_items > 0) ? "Linked products: " + data?.linked_items : "";

    showConfirmDialog({
        type: 'warning',
        title: 'Update Category?',
        description: display_msg,
        handleConfirm: () => handleOnEdit(category_data)
    });
  }


  useEffect(() => {
    refreshDialogState();

    // if(mode === 'edit'){
    //   getRelatedProductList(category_id).then((data) => {
    //     setRelatedProduct(data)
    //   });
    // }
    
  }, []); 
  
  return (
    <>
    <ConfirmDialog />
    <Box sx={{ pb: 16 }}>
      <SessionBox>
          <Box sx={{ p: 10}}>
          <form>
            <Box
                minWidth={"100%"}
                sx={{ borderBottom: 1, borderColor: theme === "dark" ? "#575757" : "lightgray", pb: 5}}
              >
                {/* linked items */}
                {
                  mode != "create" && data?.linked_items > 0 ? <Typography> ~ linked to ({data?.linked_items}) items</Typography> : null
                }

                {/* prefix and name section */}
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "1fr 3fr 3fr",
                    gridGap: 10,
                    minWidth: "100%",
                  }}
                >
                  <TextBox
                      label="Prefix"
                      defaultValue={data?.prefix || ""}
                      placeholder="Type prefix"
                      errMsg={errors.prefix?.message || ""}
                      inputProps={{
                        ...register("prefix"),
                        onChange: (event) => {
                          const value = event.target.value.toUpperCase();
                          event.target.value = value;
                        }
                      }}
                      readOnly = { data?.linked_items > 0 ? true : false}
                      /*disabled={ data?.linked_items > 0 ? true : false}*/
                  />
                  <TextBox
                      label="MM Name"
                      defaultValue={data?.mm_name || ""}
                      placeholder="Type category mm name"
                      errMsg={errors.mm_name?.message || ""}
                      inputProps={register("mm_name")}
                  />
                  <TextBox
                      label="EN Name"
                      defaultValue={data?.en_name || ""}
                      placeholder="Type category en name"
                      errMsg={errors.en_name?.message || ""}
                      inputProps={register("en_name")}
                  />
                </Box>

                {/* sequence number section */}
                <Box
                  sx={{width: '100%'}}
                >
                  <TextBox
                      label="Sequence Number"
                      type="number"
                      defaultValue={data?.sequence_number || ""}
                      placeholder="Type the sequence number"
                      errMsg={errors.sequence_number?.message || ""}
                      inputProps={register("sequence_number")}
                  />
                </Box>
            </Box>

            {/* Button Section */}
            <Box width={"100%"} sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', pt: 5, pb: 5}}>
              <Box>
                {
                  mode != "create" ? (
                    <Button 
                      onClick={confirmDeleteCategory}  
                      variant="outlined" 
                      color="error"
                      disabled={ data?.linked_items > 0 ? true : false}
                    >
                      Delete
                    </Button>
                  ) : null
                }
              </Box>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "end",
                  gap: 4,
                }}
              >
                <Button 
                  onClick={backTo}  
                  variant="outlined" 
                  color="primary"
                >
                  Cancel
                </Button>

                <LoadingButton
                  isLoading={isSubmitLoading}
                  label={mode === "create" ? "Create" : "Update"}
                  onClick={handleSubmit(onSubmit)}
                  loadingIconSize={20}
                  disabled={!hasPermission('createProductCategory') || !hasPermission("editProductCategory") || !isDirty && errors}
                />
              </Box>
            </Box>

          </form>
          </Box>
      </SessionBox>
    </Box>

    </>
  );
};

export default CreateProductCategory;


