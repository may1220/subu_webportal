import React from "react";
import { Box } from "@mui/system";
import {
  BasicTable,
  LoadingButton,
  SearchBox,
  SessionBox,
  SessionBoxContent,
  SessionBoxHeader,
} from "../../components";
import { useProductCategory, useUser } from "../../features";
import { formatVal } from "../../utils/string";
// import CreateProductCategory from "./_create";
import { useNavigate } from "react-router-dom";

const mode = Object.freeze({
  CREATE: "create",
  EDIT: "edit",
  VIEW : "view",
})

const CategoryListView = () => {
  const navigate = useNavigate();
  const { hasPermission } = useUser();
  const {
    fetchProductCategoryList,
    changeSearchTerm,
    changeCurrentPage,
    changeRowsPerPage,

    productCategory,
    isLoading,
    isError,
    searchTerm,

    errorMessage,
    rowsPerPage,
    currentPage,
    totalRows,
  } = useProductCategory();

  // const [isCreateDialogOpen, setCreateDialogOpen] = useState(false);
  const [refreshFlag, setRefreshFlag] = React.useState(false);

  const columns = [
    { id: "sequence_number", label: "Sequence", minWidth: 100 },
    { id: "prefix", label: "Prefix", minWidth: 100 },
    { id: "mm_name", label: "Name (MM)", minWidth: 100 },
    { id: "en_name", label: "Name (EN)", minWidth: 100 },
    { id: "created_by", label: "Created by", minWidth: 100 },
    { id: "created_at", label: "Created date and time", minWidth: 100 },
  ];


  const handleCreateCategory = () => {
    if(!hasPermission("viewProductCategoryList")) return;

    navigate(`/product-categories/create`, {
      state: { name: "Create", mode: mode.CREATE },
    });
  }

  const handleOnRowClick = (data) => {
    if(!hasPermission("viewProductCategoryList")) return;

    navigate(`/product-categories/${data._id}`, {
      state: { name: data.en_name, data, mode: mode.EDIT },
    });
  };

  const createData = (data = []) => {
    return data.map((item) => {
      return {
        ...item,
        mm_name: item?.mm_name ?? "-",
        en_name: item?.en_name ?? "-",
        created_at: item?.created_at ? formatVal(item.created_at, "date") : "-",
        created_by: item?.created_by ?? "-",
      };
    });
  };

  function handleOnError() {
    setRefreshFlag(!refreshFlag);
  }

  React.useEffect(() => {
    fetchProductCategoryList();
  }, [currentPage, rowsPerPage, searchTerm, refreshFlag]);

  return (
    hasPermission("viewProductCategoryList") && (
      <>
        <SessionBox>
          <SessionBoxHeader>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <SearchBox
                placeholder="Search by Name"
                changedSearchTerm={changeSearchTerm}
                sx={{ width: 300 }}
              />
            </Box>
            <LoadingButton
              isLoading={false}
              label="Create"
              onClick={handleCreateCategory}
              loadingIconSize={20}
              action="createProductCategory"
            />
          </SessionBoxHeader>

          <SessionBoxContent>
            {/* TABLE */}
            <BasicTable
              isError={isError}
              isLoading={isLoading}
              errorMsg={errorMessage}
              onError={() => handleOnError()}
              columnsConfig={columns}
              rowData={createData(productCategory)}
              rowsPerPage={rowsPerPage}
              page={currentPage}
              totalRow={totalRows}
              handleChangePage={changeCurrentPage}
              handleChangeRowsPerPage={changeRowsPerPage}
              handleOnRowClick={handleOnRowClick}
            />
          </SessionBoxContent>
        </SessionBox>
      </>
    )
  );
};

export default CategoryListView;
