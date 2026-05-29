const asyncHandler = require("express-async-handler");
const ApiError = require("../utils/apiError");
const ApiFeatures = require("../utils/apiFeatures");

exports.deleteOne = (Model, modelName) =>
  asyncHandler(async (req, res, next) => {
    const { id } = req.params;
    const document = await Model.findByIdAndDelete(id);
    if (!document) {
      return next(new ApiError(`No ${modelName} found with id ${id}`, 404));
      // res.status(404).json({ msg: `No category found with id ${id}` });
    } else {
      res.status(204).json({ data: document });
    }
  });

exports.updateOne = (Model, modelName) =>
  asyncHandler(async (req, res, next) => {
    const doc = await Model.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!doc) {
      return next(
        new ApiError(`No ${modelName} found with id ${req.params.id}`, 404),
      );
    }
    res.status(200).json({ data: doc });
  });

exports.createOne = (Model) =>
  asyncHandler(async (req, res) => {
    const newDocument = await Model.create(req.body);
    res.status(201).json({ data: newDocument });
  });

exports.getOne = (Model, modelName, populateOptions) =>
  asyncHandler(async (req, res, next) => {
    const { id } = req.params;
    let query = Model.findById(id);
    if (populateOptions) {
      query = query.populate(populateOptions);
    }
    const document = await query;
    if (!document) {
      return next(new ApiError(`No ${modelName} found with id ${id}`, 404));
    }
    res.status(200).json({ data: document });
  });

exports.getAll = (Model) => {
  return asyncHandler(async (req, res) => {
    let filter = {};
    if (req.filterObject) filter = req.filterObject;
    // build query
    const documentsCount = await Model.countDocuments();
    const apiFeatures = new ApiFeatures(Model.find(filter), req.query);
    apiFeatures
      .pageinate(documentsCount)
      .filter()
      .search()
      .limitFields()
      .sort();

    // excuate query
    const { mongooseQuery, pageinationResult } = apiFeatures;
    const documents = await mongooseQuery;
    res
      .status(200)
      .json({ results: documents.length, pageinationResult, data: documents });
  });
};
