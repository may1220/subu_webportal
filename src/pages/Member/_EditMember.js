import React from "react";
import { useForm, Controller } from "react-hook-form";
import {
  TextField,
  Button,
  Box,
  FormControlLabel,
  Checkbox,
} from "@mui/material";
import { Dialog, DialogContent } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useMember, useMetaData } from "../../features";
import { useNoti } from "../../providers";
import {
  Dropdown,
  StyledDialogAction,
  StyledDialogHeader,
  StyledIconButton,
  TYDatePicker,
  TextBox,
} from "../../components";

/**
 *
 * @param {Boolean} open true to open dialog false to close dialog
 * @param {Event} onClose event
 * @returns DialogBox
 */

const genders = ["male", "female"];

const EditMemberDialog = (props) => {
  const member = props.selected;
  const { memberPositions, farmTypes, cropTypes, refreshMetaData } =
    useMetaData();
  const { showNoti } = useNoti();
  const { updateMember, fetchMemberList } = useMember();

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    setValue,
    reset,
    control,
  } = useForm();

  const onSubmit = (data) => {
    data._id = member._id;
    updateMember(data)
      .then(() => {
        showNoti("Member Data is edited successfully!", "success");
        fetchMemberList();
      })
      .catch((errMsg) => {
        showNoti(errMsg, "error");
      })
      .finally(() => {
        props.onClose();
      });
  };
  React.useEffect(() => {
    if (props.open) {
      reset();
      refreshMetaData(["farm_type", "crop_type", "member_position"]);
    }
  }, [props.open]);
  return (
    <Dialog open={props.open} maxWidth="100%">
      <StyledDialogHeader title="Edit Member">
        <StyledIconButton label="Close" onClick={props.onClose}>
          <CloseIcon />
        </StyledIconButton>
      </StyledDialogHeader>
      <DialogContent>
        <Box
          sx={{
            width: { sm: 250, md: 800, lg: 800 },
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            columnGap: "10px",
            alignItems: "baseline",
          }}
          component="form"
          noValidate
          autoComplete="off"
        >
          {/* HIDDEN */}
          <TextField
            sx={{ display: "none" }}
            type="hidden"
            value={member?.committee?._id}
            {...register("committee_id", { required: true })}
          />

          <TextBox
            label="Member ID"
            placeholder="Type member id from member card"
            errMsg={errors.member_id?.message}
            defaultValue={member?.member_id}
            inputProps={register("member_id")}
          />

          <TextBox
            label="Member Name (MM)"
            placeholder="Type member name in myanmar ..."
            errMsg={errors.mm_name?.message}
            defaultValue={member?.mm_name}
            inputProps={register("mm_name")}
          />

          <TextBox
            label="Member Name (EN)"
            placeholder="Type member name in english ..."
            errMsg={errors.en_name?.message}
            defaultValue={member?.en_name}
            inputProps={register("en_name")}
          />

          <TextBox
            label="NRC number"
            placeholder="Type NRC number ..."
            errMsg={errors.nrc_no?.message}
            defaultValue={member?.nrc_no}
            inputProps={register("nrc_no")}
          />

          <Dropdown
            label="Position"
            placeholder="Select position..."
            iniValue={
              member?.position
                ? { id: member?.position_id, label: member?.position }
                : null
            }
            dataSource={memberPositions.map((x) => ({
              id: x._id,
              label: x.en_name,
            }))}
            errMsg={errors.position_id?.message}
            sx={{ alignSelf: "start" }}
            selectedOption={(val) =>
              setValue("position_id", val?.id ?? null, {
                shouldValidate: false,
                shouldDirty: true,
              })
            }
          />

          <TextBox
            label="Phone Number"
            placeholder="Type phone number ..."
            errMsg={errors.phone_no?.message}
            defaultValue={member?.phone_no}
            inputProps={register("phone_no")}
            disabled
          />

          <Box>
            <DateField
              name={"date_of_birth"}
              control={control}
              label={"Date Of Birth"}
              error={!!errors?.date_of_birth}
              errorMsg={errors?.date_of_birth?.message}
              defaultValue={member?.date_of_birth}
            />
          </Box>
          <Dropdown
            label="Gender"
            placeholder="Select gender..."
            // iniValue={{ 'id': data.gender, 'label': data.gender }}
            iniValue={
              member?.gender
                ? { id: member?.gender, label: member?.gender }
                : null
            }
            dataSource={genders.map((x) => ({ id: x, label: x }))}
            errMsg={errors.gender?.message}
            sx={{ alignSelf: "start" }}
            selectedOption={(val) =>
              setValue("gender", val?.id ?? null, {
                shouldValidate: false,
                shouldDirty: true,
              })
            }
          />
          <Box sx={{ width: "100%", pt: 2 }}>
            <CheckboxField
              name={"is_disabled"}
              control={control}
              label={"Is disabled ?"}
              error={!!errors?.is_disabled}
              errorMsg={errors?.is_disabled?.message}
            />
          </Box>
          <Box></Box>
          <Dropdown
            label="Farm Type"
            placeholder="Select farm type..."
            // iniValue={{ 'id': data.farm_type._id, 'label': data.farm_type.name }}
            iniValue={
              member?.farm_type
                ? { id: member?.farm_type?._id, label: member?.farm_type?.name }
                : null
            }
            dataSource={farmTypes.map((x) => ({ id: x._id, label: x.name }))}
            errMsg={errors.farm_type_id?.message}
            sx={{ alignSelf: "start" }}
            selectedOption={(val) =>
              setValue("farm_type_id", val?.id ?? null, {
                shouldValidate: false,
                shouldDirty: true,
              })
            }
          />

          <TextBox
            label="Number of Acre (Own)"
            placeholder="Type number of acre ..."
            errMsg={errors.own_no_of_acre?.message}
            defaultValue={member?.own_no_of_acre}
            inputProps={register("own_no_of_acre")}
          />

          <Dropdown
              label='Crop Type' placeholder="Select crop type..."
              iniValue={member?.crop_type ? { 'id': member?.crop_type?._id, 'label': member?.crop_type?.name } : null}
              dataSource={cropTypes.map(x => ({ 'id': x._id, 'label': x.name }))}
              errMsg={errors.crop_type_id?.message}
              sx={{ alignSelf: 'start' }}
              selectedOption={val => setValue('crop_type_id', val?.id ?? null)} />

          <TextBox
            label="Number of Acre (Rent)"
            placeholder="Type number of acre ..."
            errMsg={errors.rent_no_of_acre?.message}
            defaultValue={member?.rent_no_of_acre}
            inputProps={register("rent_no_of_acre")}
          />
        </Box>
      </DialogContent>
      <StyledDialogAction>
        <Button variant="outlined" onClick={props.onClose}>
          Close
        </Button>
        <Button
          variant="contained"
          disabled={!isDirty}
          onClick={handleSubmit(onSubmit)}
        >
          Update
        </Button>
      </StyledDialogAction>
    </Dialog>
  );
};
export default EditMemberDialog;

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
};

const CheckboxField = ({ control, name, label }) => {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { onChange, value } }) => (
        <FormControlLabel
          control={<Checkbox value={value} onChange={onChange} />}
          label={label}
        />
      )}
    />
  );
};
