import React, { useState, useEffect } from "react";
import { Box } from "@mui/system";
import {
  BasicTable,
  Dropdown,
  LoadingButton,
  SearchBox,
  SessionBox,
  SessionBoxContent,
  SessionBoxHeader,
  SessionBoxTabPanel,
  StyledTab,
  StyledTabs,
} from "../../components";
import { useProductCatalog, useProductCategory, useUser } from "../../features";

import { Warning } from "@mui/icons-material";
import { useLocation, useNavigate } from "react-router-dom";
import ROUTES from "../../configs/_routes";

const mode = Object.freeze({
  CREATE: "create",
  EDIT: "edit",
  VIEW: "view",
})

const CatalogListView = () => {
  const location = useLocation();
  const { pathname, hash } = location;
  const [tab, setTab] = React.useState(0);
  const navigate = useNavigate();
  const { hasPermission, userData } = useUser();
  const {
    getProductCatalogList,
    changeSearchTerm,
    changeCurrentPage,
    changeRowsPerPage,
    changeCategoryFilter,
    changeStatusFilter,

    productCatalog,
    categoryFilter,
    isLoading,
    isError,
    searchTerm,
    statusFilter,

    errorMessage,
    rowsPerPage,
    currentPage,
    totalRows,
  } = useProductCatalog();
  const { getAllProductCategoryList, productCategory } = useProductCategory();

  const [refreshFlag, setRefreshFlag] = useState(false);

  const columns = [
    { id: "product_code", label: "Code", minWidth: 100 },
    { id: "product_name", label: "Product Name", minWidth: 100 },
    { id: "category_mm_name", label: "Category", minWidth: 100 },
    { id: "manufacture", label: "Brand", minWidth: 100 },
    { id: "price", label: "Price", minWidth: 100 },
    { id: "cost", label: "Cost", minWidth: 100 },
    { id: "margin", label: "Margin", minWidth: 100 },
    { id: "instock", label: "In Stock", minWidth: 100 },
  ];

  const constructinStockDataRow = (track_stock = false, is_low_stock = false, instock) => {
    if (track_stock) {
      if (!is_low_stock) return instock
      else return (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
          <Warning sx={{ color: "#EBC351", m: 0 }} />
          {instock}
        </Box>
      )
    } else {
      return "-"
    }
  }

  
  const createData = (data = []) => {
    const getClusterData = (clusters, cluster_id) => {
      if(cluster_id === null) {
        return clusters.find(c => c.name === 'Yangon') || {price : "-", cost : "-", margin : "-"}
       }
       return clusters.find(c => c._id === cluster_id) || {price : "-", cost : "-", margin : "-"}
    }
    return data.map((item) => {
      const clusterData = getClusterData(item.clusters, userData.cluster_id)
      
      return {
        ...item,
        product_code: item?.product_code ?? "-",
        product_name: item?.product_name ?? "-",
        category_mm_name: item?.category_mm_name ?? "-",
        manufacture: item?.manufacture ?? "-",
        price: clusterData?.price ?? "-",
        cost: clusterData?.cost ?? "-",
        margin: clusterData?.margin ?? "-",
        instock: constructinStockDataRow(item.track_stock, item.is_low_stock ,item.instock),
        unit: item?.unit ?? '-',
      };
    });
  };

  function handleOnError() {
    setRefreshFlag(!refreshFlag);
  }

  function handleOnSwitch(status) {
    navigate(pathname + `#${status}`)
    changeStatusFilter(status)
  }

  function handleOnCreate() {
    // if(!hasPermission("createProduct")) return;

    navigate(`${ROUTES.CATALOG}/create`, {
      state: { name: "Create Product", data: {}, mode: mode.CREATE },
    });
  }

  const handleOnRowClick = (data) => {
    // if(!hasPermission("viewProductList")) return;

    navigate(`${ROUTES.CATALOG}/${data._id}`, {
      state: { name: data.product_name, data: { _id: data._id }, mode: mode.EDIT },
    });
  };

  useEffect(() => {
    getAllProductCategoryList();
  }, []);

  useEffect(() => {
    getProductCatalogList("list");
  }, [currentPage, rowsPerPage, searchTerm, refreshFlag, categoryFilter, statusFilter]);

  React.useEffect(() => {
    if (hash == '#available') {
          setTab(0);
          changeStatusFilter('available');
    } else if (hash == '#notAvailable') {
          setTab(1);
          changeStatusFilter('notAvailable');
    } else {
          setTab(0);
          changeStatusFilter('available');
    }
}, [hash])

  return (
    hasPermission("viewProductList") && (
      <SessionBox>
        <SessionBoxTabPanel>
          <StyledTabs value={tab}>
            <StyledTab label='Available' id={0} onClick={() => handleOnSwitch('available')} />
            <StyledTab label='Not Available' id={1} onClick={() => handleOnSwitch('notAvailable')} />
          </StyledTabs>
        </SessionBoxTabPanel>
        <SessionBoxHeader>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <SearchBox
              placeholder="Search by Name, code"
              changedSearchTerm={changeSearchTerm}
              sx={{ width: 300 }}
            />
            <Dropdown
              placeholder="Filter By Category Name"
              selectedOption={(b) => changeCategoryFilter(b?._id || "")}
              dataSource={productCategory.map((c) => ({
                ...c,
                label: c.mm_name,
              }))}
              sx={{ minWidth: "200px" }}
              reset={refreshFlag}
            />
          </Box>
          <LoadingButton
            isLoading={false}
            label="Create"
            onClick={handleOnCreate}
            loadingIconSize={20}
            action="createNewProduct"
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
            rowData={createData(productCatalog)}
            rowsPerPage={rowsPerPage}
            page={currentPage}
            totalRow={totalRows}
            handleChangePage={changeCurrentPage}
            handleChangeRowsPerPage={changeRowsPerPage}
            handleOnRowClick={handleOnRowClick}
          />
        </SessionBoxContent>
      </SessionBox>
    )
  );
};

export default CatalogListView;
