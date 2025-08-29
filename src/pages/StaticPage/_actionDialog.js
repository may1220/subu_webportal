import React from "react";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { Button, Dialog, DialogContent, FormGroup, FormHelperText, FormLabel } from "@mui/material";
import { StyledDialogAction, StyledDialogHeader, StyledIconButton, TextBox, LoadingButton, Dropdown } from "../../components";
import { Close } from "@mui/icons-material";
import { Box } from "@mui/system";
import { useStaticPage } from "../../features";
import ReactQuill from "react-quill";
import 'react-quill/dist/quill.snow.css';

const mode = Object.freeze({
    EDIT: 'edit',
    VIEW: 'view',
    CREATE: 'create'
});

const appNames = [
    { id: 'committee', label: 'Committee' },
    { id: 'shop', label: 'Shop' },
    { id: 'member', label: 'Member' }
]

const validationSchema = yup.object().shape({
    name: yup
          .string()
          .required("Page Name is required"),
    app: yup
          .string()
          .required('App Name is required'),
    content: yup
          .string()
          .required("Page Content is required")
});

/**
 * ## StaticPage
 * @param {Object} props 
 * @param {Boolean} props.isOpen
 * @param {Object} props.pageInfo
 * @param {Event} props.handleClose
 * @param {("view"|"edit")} props.mode
 */
const StaticPageAction = (props) => {
    const { register, handleSubmit, setValue, setError, formState: { errors, isDirty } } = useForm({
        resolver: yupResolver(validationSchema),
        defaultValues: props.pageInfo || {},
        values: props.pageInfo || {}
    });

    const { apiAction, createStaticPage, updateStaticPage, refreshDialogState } = useStaticPage();

    const onPageContentChange = (content) => {
        setValue('content', content, { shouldDirty: true, shouldValidate: true });
    }

    const reset = () => {
        setValue('name', '', { shouldValidate: false, shouldDirty: false });
        setValue('app', '', { shouldValidate: false, shouldDirty: false });
        setValue('content', '', { shouldValidate: false, shouldDirty: false });
    }

    const onSubmit = async (data) => {
        const execFunc = () => props.mode == mode.CREATE ? createStaticPage(data) : props.mode == mode.EDIT ? updateStaticPage(props.pageInfo._id, data) : '';
        execFunc()
        .then(() => props.handleClose())
        .catch(errors => {
            if(errors && typeof errors == 'object') {
                Object.entries(errors).forEach(([fieldName, message]) => {
                    setError(fieldName, { type: 'custom', message });
                })
            }
        })
    }

    React.useEffect(() => {
        if(!props.isOpen){
            reset();
            refreshDialogState();
        }
    }, [props.isOpen]);

    return (
        <Dialog open={props.isOpen} fullWidth maxWidth="md">
            <StyledDialogHeader title={`${props.mode == mode.EDIT ? `Edit ${props.pageInfo?.name} page` : props.mode == mode.CREATE ? "Create Static Page" : props.pageInfo?.name}`}>
                <StyledIconButton label="Close" onClick={props.handleClose}>
                        <Close />
                </StyledIconButton>
            </StyledDialogHeader>

            <DialogContent>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>

                <TextBox
                    label='Page Name'
                    defaultValue={ props.pageInfo?.name || ''}
                    errMsg={ errors.name?.message || '' }
                    InputProps={{...register('name', { required: 'Page Name is required' }), readOnly: props.mode == mode.VIEW}} />

                <Dropdown
                    dataSource={ appNames }
                    placeholder="Select App"
                    errMsg={ errors.app?.message || '' }
                    iniValue={ appNames.filter(appName => appName.id == props.pageInfo?.app)[0] || null }
                    selectedOption={ (app) => setValue('app', app?.id || '', { shouldValidate: false, shouldDirty: true }) }
                />

                <FormGroup>
                    <FormLabel>Page Content</FormLabel>
                    <ReactQuill theme="snow" defaultValue={props?.pageInfo?.content ?  props?.pageInfo?.content : 'update your content'} onChange={onPageContentChange} readOnly={props.mode == mode.VIEW} />
                    <FormHelperText sx={{ color: '#FF0000' }}>
                        {errors.content?.message || ''}
                    </FormHelperText>
                </FormGroup>

                </Box>
            </DialogContent>

            <StyledDialogAction isError={apiAction.isError} errMsg={apiAction.errorMessage}>
                <Button onClick={props.handleClose} variant="outlined">Close</Button>
                {
                        [mode.EDIT, mode.CREATE].includes(props.mode) && 
                        <LoadingButton
                            isLoading={apiAction.isLoading}
                            label={ props.mode == mode.EDIT ? 'Update' : 'Create' }
                            onClick={handleSubmit(onSubmit)}
                            loadingIconSize={20}
                            disabled={!isDirty} />
                }
            </StyledDialogAction>
        </Dialog>
    )
}

export default StaticPageAction;